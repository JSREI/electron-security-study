# Electron源代码保护方案



方案：

- bytenode
- https://www.v2ex.com/t/549319
- 基于v8的方案
  -  将js编译为v8 bytecode
  -  electron v8 snapshot
     -  https://github.com/miklschmidt/node-nw-snapshot
     -   node webkit vm snapshot 
- wasm
  - typescript似乎能够直接编译为wasm？
  - 那javascript是否能够编译为wasm呢？
- nw.js 
  - 可以编译为二进制.bin文件 
- jsvmp（开源方案 & 自写方案）
- native module，核心js混淆加密为二进制   rust写native可能更难被破解一些 
- 证书防护
  - https://github.com/dialogs/electron-ssl-pinning


核心逻辑写到native层



这有个加密方案，尝试分析破解： 

https://github.com/toyobayashi/electron-asar-encrypt-demo



资源文件保护，让asar无法解包： 

https://github.com/sleeyax/asarmor











