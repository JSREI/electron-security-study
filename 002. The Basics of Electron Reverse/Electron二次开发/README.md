# Electron二次开发



一、二次开发插入恶意逻辑

本节是基于第二部分解包出来的源代码二次开发，使用webstorm创建一个空项目，将上面从app.asar中逆向处理的源代码拷贝过去，但是这里涉及到了几个比较蛋疼的问题，逆向出来的package.json文件里是没有devDependencies的，而electron是开发环境依赖，所以要自己手动：

```
npm init
npm add electron --save-dev
```

然后为package.json添加一个script：
```
"start" : " electron . " ,
```

![15](README.assets/784924-20210117222931563-732124745.jpg)
然后npm start看下效果：
![16](README.assets/784924-20210117222931926-2050251490.jpg)
酷！程序已经被运行起来了！
然后想一想，如何搞个恶意逻辑呢，这里只是为了演示可以做这个事情，所以就在程序启动后显示一个对话框提示一下知道我们修改逻辑成功了即可。
在renderer.js中插入一个alert框，它会在程序启动的时候运行：
![17](README.assets/784924-20210117222932379-1408815677.jpg)
再次npm start，效果就是这样的：
![18](README.assets/784924-20210117222932767-1583225769.jpg)





# 二、重新打包发布带有恶意逻辑的包

### 2.1 整个程序重新打包

上面已经插入了恶意逻辑，接下来就是打包发布了，这里采用electron-builder：

https://github.com/electron-userland/electron-builder

先安装此工具：

```
npm install electron-builder -g
```

打包前需要先为项目添加一些打包选项，编辑项目根目录下的package.json文件，为其添加build选项：

```
"build": {
  "appId": "cc11001100.electron.example-001", // 程序包名
  "copyright": "CC11001100", // 版权相关信息
  "productName": "example-001",  // 项目名字
  "dmg": {
    "background": "res/background.png",  // 背景图片的路径
    "window": {
// 启动后窗口左上角位置
      "x": 100,
      "y": 100,
// 启动后窗口的大小
      "width": 500,
      "height": 300
    }
  },
  "win": {
// 打包后的文件会有个图标，这个图标的路径，不指定的话默认的不好看
    "icon": "res/logo.png"
  }
```

注意这里的图标、appId什么的要对应好，然后在项目的根路径下执行：

```
electron-builder
```

即可开始打包，最终得到了发布包：

![19](README.assets/784924-20210117222933131-973804346.jpg)

运行它：

![20](README.assets/784924-20210117222933488-1977863109.jpg)



## 2.2 重打包asar

但是通常情况下我们都是不知道appId之类的东西的，这个时候只重打包asar，然后把目录重新打包为exe格式的zip包。

将项目的node依赖及其他无用的东西删除掉，只保留最开始解出来的东西就可以了，不然打出来的包会很大：

![21](README.assets/784924-20210117222933835-1864132948.jpg)

在项目根目录下将整个项目打包为app.asar：

```
asar p . / app.asar
```

然后用这个app.asar狸猫换太子，把resources下的app.arsr替换掉。

TODO 怎么把文件夹打包为exe呢？ 这里还没找到比较好的方案

有意思的资料，这里是一个对Electron开发的程序的源码安全性的讨论：

```
https://github.com/electron/electron/issues/2570
```























