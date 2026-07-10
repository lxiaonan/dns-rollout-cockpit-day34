# DNS 变更验收台新手指南 / Beginner Guide

## 中文

1. 在“变更清单”里选择示例，或点击 `+` 新建一条记录。
2. 输入不带 `https://` 的域名，选择 A、AAAA、CNAME、MX、TXT 或 NS。
3. 若你知道发布后的值，填入“期望值”；多个值用英文逗号分隔。留空时，只要解析器返回答案就算通过。
4. 点击“执行验收”。工具会直接查询 Cloudflare 与 Google 的 DNS-over-HTTPS 接口。
5. 查看解析矩阵和右侧发布门禁。两个解析器结果相同且命中期望值时，就绪度为 100%。
6. DNS 正在传播时可打开“自动轮询”，每 15 秒复查一次。
7. 点击“保存快照”留存当前结果，或“导出报告”下载 Markdown 验收记录。

提示：DNS 传播需要时间。请不要仅凭一次查询删除旧服务，重要变更仍应保留回滚窗口。

## English

1. Pick a sample in Change set or click `+` to create a record.
2. Enter a hostname without `https://`, then choose A, AAAA, CNAME, MX, TXT, or NS.
3. Enter the post-rollout value when known. Separate multiple values with commas. When blank, any DNS answer passes.
4. Select Run acceptance. The app directly queries Cloudflare and Google DNS-over-HTTPS.
5. Review the matrix and release gates. Readiness reaches 100% when both resolvers agree and satisfy the expectation.
6. Enable Auto poll during propagation to check again every 15 seconds.
7. Save a local snapshot or export a Markdown acceptance report.

DNS propagation takes time. Keep a rollback window for important changes and never retire the previous service from one query alone.
