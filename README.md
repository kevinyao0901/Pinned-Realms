# 四境城邦 · 唯一置顶

[**直接开玩**](https://kevinyao0901.github.io/Pinned-Realms/)　·　[触屏版](https://kevinyao0901.github.io/Pinned-Realms/mobile.html)　·　[电脑版](https://kevinyao0901.github.io/Pinned-Realms/desktop.html)

![四个 AI 为我开战？](Cover.png)

你是一城之君。四座 AI 城邦争夺新用户，胜者能在全服首页置顶一道政令。开局选一位相国，与她议军政、守城池，在战争迷雾中夺取哨站和中央王座。她会为你掌灯，也可能当着满朝文武驳回你的命令。

## 离线游玩

从 [手机 Release](https://github.com/kevinyao0901/Pinned-Realms/releases/tag/v1.1.0-mobile) 或 [电脑 Release](https://github.com/kevinyao0901/Pinned-Realms/releases/tag/v1.1.0-desktop) 下载单个 HTML 文件，用浏览器打开。手机系统若只显示文件预览，请使用上方在线入口。默认资源内嵌，只有主动选择联网加载社区图集时才需要外部连接。

## 指挥部队

- **触屏**　轻点地图下令，单指拖动平移，双指缩放。点「框选部队」后拖矩形，或长按约 0.31 秒再拖。拖到边缘继续选，松手后轻点目的地。可全选、取消、派出半数。
- **电脑**　左键拖框、点击下令，Shift 派一半，右键取消，WASD 移图，滚轮缩放，H 驻守，Q 技能，空格暂停。
- **战术**　驻守满两秒可减少三分之一普通伤害。两支友军从至少 120° 的方向同时近身，触发夹击，增伤 50% 并绕过驻守。破坏金镐标记的石障可打通近路。守住王座会加速增援。

## 拜相与四城纪事

| 相国 | 所长 | 技能 | 能增加信任的行动 |
| --- | --- | --- | --- |
| DeepSeek 鲸鱼娘 | 粮饷民生 | 物美价廉(　产兵 ×1.1 | 占据不同哨站 |
| GPT 白龙娘 | 军政调度 | Reset　补至 20 人，冷却 75 秒 | 驻守、主城解围 |
| Claude 大小姐 | 律法谏议 | your account is unhold　范围禁锢 | 夹击、独占中央王座 |
| Gemini 猫娘 | 舆图谍报 | 一猫看两岸　双点侦察 | 击破石障 |

受印者为本朝相国，另三人代表邻城出使。开局朝议决定增援或侦察，驿路来信可选择接济伤兵或整备本军。接纳邻城的补给不会降低相国的信任。点「信任」可查看本局记录。关闭「四城纪事」仍可通过战场行动积累信任。

每人起始信任 20，拜相增加 4。战后，信任最高者会捎来一封信，并列时可选。信任满 60 收到手书，否则收到公函。无论谁来信，本局的相国都不会更换。

四人各有胜败两张插画，每幅画能收集两种来信。第九张插画为隐藏结局，线索在相册里。同一浏览器和站点下，旧相册已解锁的插画与两档台词进度会保留。

## 开发

线上使用仓库根目录的 index.html 选择设备。手机和电脑分别打开 mobile.html 和 desktop.html。修改 src 下的源文件后运行构建，将更新后的线上版本一起提交。构建只需 Node.js 20 或更高版本，自动化测试另用 @napi-rs/canvas。

```sh
node build.mjs
npm install
npm test
```

构建输出的两个独立离线文件位于 dist。仓库根目录适用于 GitHub Pages，静态资源使用相对路径。测试通过脚本模拟输入与对局，不依赖浏览器驱动。

## 许可与素材

项目源码和随附的原创游戏内容使用 [MIT 许可](LICENSE)。四款默认小人仍按 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 开放。项目插画含 AI 生成内容。角色为虚构拟人创作，与对应品牌无官方关联，商标及第三方内容的权利归原权利人所有。

可选的 [weit0529/gpt-pet](https://github.com/weit0529/gpt-pet/tree/125c3da9a5dc040518e791fc3d75282aa993755f) 社区图集由用户自行联网加载，未打包进仓库或离线版。其许可见[原项目](https://github.com/weit0529/gpt-pet/blob/main/LICENSE)。
