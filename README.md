# 四境城邦 · 唯一置顶

[**直接开玩**](https://kevinyao0901.github.io/Pinned-Realms/)　·　[触屏版](https://kevinyao0901.github.io/Pinned-Realms/mobile.html)　·　[电脑版](https://kevinyao0901.github.io/Pinned-Realms/desktop.html)

![四个 AI 为我开战？](Cover.png)

四家架空 AI 城邦争夺用户。你指挥其中一支军团，在迷雾、河谷和哨站之间决定谁能拿下首页。战斗胜负决定这一天如何结束，好感度决定谁会在战后联系你。

## 离线游玩

从 [手机 Release](https://github.com/kevinyao0901/Pinned-Realms/releases/tag/v1.0.0-mobile) 或 [电脑 Release](https://github.com/kevinyao0901/Pinned-Realms/releases/tag/v1.0.0-desktop) 下载单个 HTML 文件，用浏览器打开。手机系统若只显示文件预览，请使用上方在线入口。默认资源内嵌，只有主动选择联网加载社区图集时才需要外部连接。

## 指挥部队

- **触屏**　轻点地图下令，单指拖动平移，双指缩放。点「框选部队」后拖矩形，或长按约 0.31 秒再拖。拖到边缘继续选，松手后轻点目的地。可全选、取消、派出半数。
- **电脑**　左键拖框、点击下令，Shift 派一半，右键取消，WASD 移图，滚轮缩放，H 驻守，Q 技能，空格暂停。
- **战术**　驻守满两秒可减少三分之一普通伤害。两支友军从至少 120° 的方向同时近身，触发夹击，增伤 50% 并绕过驻守。破坏金镐标记的石障可打通近路。守住王座会加速增援。

| 阵营 | 技能 | 能增加她好感的行动 |
| --- | --- | --- |
| DeepSeek 鲸鱼娘 | 物美价廉(　产兵 ×1.1 | 占据不同哨站 |
| GPT 白龙娘 | Reset　补至 20 人，冷却 75 秒 | 驻守、主城解围 |
| Claude 大小姐 | your account is unhold　范围禁锢 | 夹击、独占中央王座 |
| Gemini 猫娘 | 一猫看两岸　双点侦察 | 击破石障 |

## 好感与结局

每局从 20 分开始，搭档额外获得 4 分。私信、主线、群聊小剧场以及战场行为都会改变各自的好感。亲手攻破一座主城也会让对应角色失望。点「好感」可查看分数、变动原因和目标进度。

最高分角色进入个人结局，同分时可在第一名之间选择。满 60 分进入恋爱线，否则进入战友线。四人各有胜利和落败插画，个人结局共 16 个台词版本。另有一幅隐藏结局，线索在相册里。好感每局重算，已收集的结局保存在当前浏览器本地。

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
