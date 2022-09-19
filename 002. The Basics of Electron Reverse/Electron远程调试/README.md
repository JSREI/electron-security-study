# Electron远程调试





Chromium有个启动选项， 支持在启动的时候制定一个调试端口启动一个调试服务，允许远端连接，可实现远程调试。



远程调试协议，通过CDP协议来连接到Chromium调试



在Electron程序启动的时候加一个这个选项： 

```
--remote-debugging-port=10086
```

开启Chrome远程调试：





















