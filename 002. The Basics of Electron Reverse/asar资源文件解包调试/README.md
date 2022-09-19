# asar资源文件调试



electron应用的大部分逻辑都打包在app.asar中，这是一个归档文件，可以使用工具对其解压，得到程序的源代码



解压，

读取app文件夹中的



先安装解包工具： 

```
npm install --location=global --engine-strict asar
```



然后解包： 

```
asar e app.asar app
```













