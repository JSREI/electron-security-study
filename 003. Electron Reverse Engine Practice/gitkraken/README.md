# gitkraken逆向破解笔记



# 一、简介

gitkraken是一个git可视化的工具。



在github上有一个组织：

```
https://github.com/gitkraken
```

但是似乎并没有开源的项目，如果能够找到gitkraken的源码的话分析起来会容易得多，找不到也没关系，反正混淆的代码也能凑活着读。



# 二、安装

从这里下载安装文件： 

```
https://www.gitkraken.com/download/windows64
```



从启动图标打开文件所在位置，一步一步，找到真正的安装目录：

```
C:\Users\CC11001100\AppData\Local\gitkraken
```

将资源文件解包：

```
asar e app.asar app
```

然后将原来的`app.asar`重命名为`app.asar.bak`之类的，总之不要叫`app.asar`，然后使用WebStorm打开app文件夹，就可以开始分析了。 

# 三、流程分析









# 四、破解方案



## 禁止更新

每次启动的时候不再进行更新检查？以防止更新之后失效。





















