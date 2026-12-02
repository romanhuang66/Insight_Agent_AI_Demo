import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'InsightAgent · 从反馈到洞察',description:'面向 AI 产品的用户反馈分析工作台。数据导入、情感分析、问题洞察与运营报告。'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="zh-CN"><body>{children}</body></html>}
