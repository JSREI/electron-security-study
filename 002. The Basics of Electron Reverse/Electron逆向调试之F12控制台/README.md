# Electron逆向调试之F12控制台





参考官方文档：

```
https://www.electronjs.org/zh/docs/latest/api/web-contents
```





通过F12打开控制台调试



在创建window的时候使用选项禁用开发者工具：

```js
new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true
      devTools: true
    }
  })
```



一般情况下控制台都是被禁用了的，控制台相关的方法操作：

```js
mainWindow.webContents.openDevTools({mode:"detach"})
mainWindow.webContents.closeDevTools() 
```



打开开发者工具： 

```js
webContents.openDevTools([options])
```

关闭开发者工具： 

```js
webContents.closeDevTools()
```

判断开发者工具是否处于打开状态： 

```js
webContents.isDevToolsOpened()
```

判断开发者工具是否处于获得焦点的状态： 

```js
webContents.isDevToolsFocused()
```

切换开发者工具的显示状态： 

```js
webContents.toggleDevTools()
```



打开控制台：

先解压资源文件：

```bash
asar extract app.asar app
```

然后找到入口文件，一般情况下是main.js： 

```js
// 在main.js中加入这行代码，打开控制台 
mainWindow.webContents.openDevTools(); 
```

无需重打包，将app.asar重新命名即可，找不到app.asar就会去app文件夹下寻找：

```bash
mv app.asar app.asar.bak
```



添加Electron的Hook，使得控制台总是处于可用状态： 

```
WebContents::WebContents
WebContents::OpenDevTools
.SetMethod("openDevTools", &WebContents::OpenDevTools)
.SetMethod("toggleDevTools", &WebContents::ToggleDevTools)
```



监听开发者工具打开的事件

```js
mainWindow.webContents.on('devtools-opened', function() {
  mainWindow.webContents.addWorkSpace(__dirname);
});
```













