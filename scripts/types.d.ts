// 让 tsconfig 能识别同步生成的 manifest.json 之外没有额外类型的东西。
declare module '*.md' {
  const content: string
  export default content
}
