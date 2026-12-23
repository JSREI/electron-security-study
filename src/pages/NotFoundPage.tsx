import { Result, Button } from 'antd'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="content">
      <Result
        status="404"
        title="页面不存在"
        subTitle="这个链接对应的笔记可能被改名或还没写完。"
        extra={
          <Link to="/">
            <Button type="primary">回到首页</Button>
          </Link>
        }
      />
    </div>
  )
}
