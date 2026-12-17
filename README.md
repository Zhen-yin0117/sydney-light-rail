# 悉尼轻轨 · Sydney Light Rail

**[▶ 打开在线模拟器](https://zhen-yin0117.github.io/sydney-light-rail/)**　 · 　[离线单文件版](https://github.com/Zhen-yin0117/sydney-light-rail/raw/refs/heads/main/george/site/index.html)　 · 　[English](README.en.md)

从环形码头出发，沿乔治街穿过市中心，听着英文报站驶入维多利亚女王大厦站。也可以在 Central 换乘 L1，去达令港看船从皮尔蒙特桥旁驶过。

[![L2 电车驶入乔治街的维多利亚女王大厦站，两侧可见站牌与商铺](docs/screenshots/qvb.jpg)](https://zhen-yin0117.github.io/sydney-light-rail/#qvb)

## 选一段旅程

在支持 WebGL 的浏览器中打开即可运行，无需安装。点击站名可以直接看进站，点击左上角的线路编号可以换线。

| 线路 | 起点 → 终点 | 站数 | 从这里开始 |
| --- | --- | ---: | --- |
| **L1** | Central Grand Concourse → Dulwich Hill | 23 | [从中央车站发车](https://zhen-yin0117.github.io/sydney-light-rail/#l1) |
| **L2** | Circular Quay → Randwick | 14 | [沿乔治街驶入 QVB](https://zhen-yin0117.github.io/sydney-light-rail/#qvb) |
| **L3** | Circular Quay → Juniors Kingsford | 15 | [在 Moore Park 过岔](https://zhen-yin0117.github.io/sydney-light-rail/#fork) |

## 沿途实机截图

点击图片进入对应地点。截图取自模拟器的实时三维画面，光线和天气会随模拟时间变化。

| [环形码头 · 歌剧院与海港大桥](https://zhen-yin0117.github.io/sydney-light-rail/) | [达令港 · 皮尔蒙特桥与海事博物馆](https://zhen-yin0117.github.io/sydney-light-rail/#darling) |
| --- | --- |
| [![从环形码头望向海港大桥和悉尼歌剧院](docs/screenshots/quay.jpg)](https://zhen-yin0117.github.io/sydney-light-rail/) | [![俯瞰达令港、游艇和皮尔蒙特桥](docs/screenshots/darling.jpg)](https://zhen-yin0117.github.io/sydney-light-rail/#darling) |
| **[Kensington · 傍晚的 Anzac Parade](https://zhen-yin0117.github.io/sydney-light-rail/#kensington)** | **[唐人街 · 入夜的乔治街](https://zhen-yin0117.github.io/sydney-light-rail/#chinatown)** |
| [![L3 电车沿 Anzac Parade 驶向 Kingsford](docs/screenshots/kensington.jpg)](https://zhen-yin0117.github.io/sydney-light-rail/#kensington) | [![唐人街站的电车与亮起的店招](docs/screenshots/market.jpg)](https://zhen-yin0117.github.io/sydney-light-rail/#chinatown) |

## 操作

拖动旋转视角，滚轮或双指缩放。点太阳图标可选择晴天、多云或阵雨，也可以把时间调到日落。声音默认关闭，点扬声器开启环境声、行车声和英文广播。

| 快捷键 | 功能 |
| --- | --- |
| 空格 | 播放或暂停 |
| 1 / 2 / 3 / 4 / 5 | 跟拍、街角、航拍、前窗、海港 |
| M / B | 线路地图、沿街店招 |
| S / H | 开关声音、隐藏或显示控件 |

## 本地构建

直接打开 `george/site/index.html` 即可离线体验。修改源码后，使用 Node.js 22 或更新版本重新构建，无需安装 npm 依赖。

```sh
git clone https://github.com/Zhen-yin0117/sydney-light-rail.git
cd sydney-light-rail/george
node bundle.cjs
node verify.cjs
node fronts-test.cjs
```

[路线、建模与数据来源](README.zh-CN.md) · [英文开发说明](README.en.md)

## 数据与许可

本项目为非官方模拟。站位、建筑、店面和运行时间经过简化，请勿用于实际出行规划。

- 原创代码采用 [MIT 许可](LICENSE)。[Three.js](george/THREE-LICENSE.txt) 保留原许可声明。
- 地图数据及截图中的地理信息 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，地图数据库及其派生数据遵循 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。
- 英文广播使用 [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) 合成。店名与商标归各自权利人所有。
