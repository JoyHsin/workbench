import AppKit
import WebKit

let app = NSApplication.shared
let dataFile = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("TeacherDesk/data.json")

final class Desk: NSObject, NSApplicationDelegate, WKUIDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    var window: NSWindow!
    var web: WKWebView!
    func applicationDidFinishLaunching(_ notification: Notification) {
        do {
            try FileManager.default.createDirectory(at: dataFile.deletingLastPathComponent(), withIntermediateDirectories: true)
            let config = WKWebViewConfiguration()
            let controller = config.userContentController
            controller.add(self, name: "desk")
            if FileManager.default.fileExists(atPath: dataFile.path) {
                let data = try Data(contentsOf: dataFile)
                _ = try JSONSerialization.jsonObject(with: data)
                let text = String(decoding: data, as: UTF8.self)
                let json = String(decoding: try JSONEncoder().encode(text), as: UTF8.self)
                controller.addUserScript(WKUserScript(source: "window.initialData="+json, injectionTime: .atDocumentStart, forMainFrameOnly: true))
            }
            web = WKWebView(frame: .zero, configuration: config)
            web.uiDelegate = self
            web.navigationDelegate = self
            let screen = NSScreen.main!.visibleFrame
            window = NSWindow(contentRect: NSRect(x:0,y:0,width:min(1360,screen.width-50),height:min(910,screen.height-70)),styleMask:[.titled,.closable,.resizable,.miniaturizable],backing:.buffered,defer:false)
            window.title = "教师工作台"
            window.contentMinSize = NSSize(width:960,height:600)
            window.contentView = web
            window.center()
            window.makeKeyAndOrderFront(nil)
            let file = Bundle.main.url(forResource:"desk",withExtension:"html")!
            web.loadFileURL(file,allowingReadAccessTo:file)
            app.activate(ignoringOtherApps:true)
        } catch { NSAlert(error:error).runModal();app.terminate(nil) }
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool { true }
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(navigationAction.request.url == Bundle.main.url(forResource:"desk",withExtension:"html") ? .allow : .cancel)
    }
    func webView(_ webView:WKWebView,runJavaScriptTextInputPanelWithPrompt prompt:String,defaultText:String?,initiatedByFrame frame:WKFrameInfo,completionHandler:@escaping(String?)->Void) {
        guard prompt=="save",let value=defaultText else {completionHandler(nil);return}
        do {
            let data=Data(value.utf8)
            _ = try JSONSerialization.jsonObject(with:data)
            try data.write(to:dataFile,options:.atomic)
            completionHandler("ok")
        } catch { completionHandler(error.localizedDescription) }
    }
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert=NSAlert()
        alert.messageText=message
        alert.runModal()
        completionHandler()
    }
    func userContentController(_ userContentController: WKUserContentController,didReceive message: WKScriptMessage) {
        guard let body=message.body as? String else{return}
        do {
            if body=="import" {
                let panel=NSOpenPanel()
                panel.allowedContentTypes=[.json]
                if panel.runModal() == .OK, let url=panel.url {
                    let text=try String(contentsOf:url,encoding:.utf8)
                    web.callAsyncJavaScript("window.restore(text)",arguments:["text":text],in:nil,in:.page,completionHandler:nil)
                }
            } else {
                let panel=NSSavePanel()
                panel.nameFieldStringValue="教师工作台备份.json"
                if panel.runModal() == .OK, let url=panel.url {try body.write(to:url,atomically:true,encoding:.utf8)}
            }
        } catch { NSAlert(error:error).runModal() }
    }
}
let menu=NSMenu()
for (name,items) in [("教师工作台",[("退出教师工作台","terminate:","q")]),("编辑",[("撤销","undo:","z"),("剪切","cut:","x"),("复制","copy:","c"),("粘贴","paste:","v"),("全选","selectAll:","a")]),("窗口",[("关闭","performClose:","w"),("最小化","performMiniaturize:","m")])] {
    let sub=NSMenu(title:name)
    for (title,action,key) in items {sub.addItem(withTitle:title,action:NSSelectorFromString(action),keyEquivalent:key)}
    menu.addItem(withTitle:name,action:nil,keyEquivalent:"").submenu=sub
}
app.mainMenu=menu
let delegate=Desk()
app.delegate=delegate
app.setActivationPolicy(.regular)
app.run()
