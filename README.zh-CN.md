# 悉尼轻轨 · 路线、建模与数据来源

[在线体验](https://zhen-yin0117.github.io/sydney-light-rail/) · [返回首页](README.md)

离线使用时，用支持 WebGL 的浏览器打开 george/site/index.html。渲染、地图和音频都在文件里。无需服务端，浏览器不会向外部发送音频。

## 体验方式

- L1 从 Central Grand Concourse 出发，经 Darling Harbour 和内西区抵达 Dulwich Hill。全程 23 站，模型站间约 12.27 公里，模拟约 33 分钟。点左上角切换线路，L1 与其他两条线路在 Central 切换。L1 使用现有车模单组运行，站台、车辆外观及坡度经过简化。
- 地址末尾加 #l1 可直接发车。#darling、#pyrmont、#icc 分别展示达令港、皮尔蒙特桥和会展中心。在 L1 中按 5 可进入海港机位，点播放继续乘车。选择其他线路后按 5 可看 Circular Quay。
- 太阳按钮切换随机天气、晴朗、多云和阵雨，时间滑杆支持定时观景。自动流转以正常播放速度每 16 分钟模拟一天。天气为本地模拟。
- 运行 python3 l1.py 从随附的双向 OSM 轨道与分区文件生成 west.json。inner.js 包含地标、轨道、车站及街景。音频 19 至 41 是 L1。node verify.cjs 覆盖三条线路，check.py 仅检查 L2 / L3。
- 轨道及地理资料来自 [OpenStreetMap](https://www.openstreetmap.org/relation/964748)，站序参考 [Transport for NSW](https://transportnsw.info/routes/details/sydney-light-rail/l1/780l1)。地标参考 [Pyrmont Bridge](https://www.darlingharbour.com/see-do-stay/pyrmont-bridge-%281%29) 及 [ICC](https://www.hassellstudio.com/project/icc-darling-harbour-sydney)。建筑高度、桥身、展船、灯光、植物及街景是艺术化重建，并未逐街核对 Google 街景。


L2 从 Circular Quay 出发，经市中心、Central Chalmers Street、Surry Hills、Moore Park、Royal Randwick、Wansey Road 和 UNSW High Street 到 Randwick，随后循环。14 站、南行站间总长约 8.45 公里，模拟时长约 21 分钟。地址末尾可加 #surry-hills 或 #tunnel 直接从新路段开始。

L3 共 15 站，约 8.51 公里，模拟约 22 分钟。从 Moore Park 往南分岔，经 ES Marks、Kensington、UNSW Anzac Parade、Kingsford 抵达 Juniors Kingsford。地址末尾加 #l3、#fork 或 #kingsford 可直接体验。左上角切线时，共线段保持位置，分岔后回到 Moore Park。站序参考 [Transport for NSW](https://transportnsw.info/routes/details/sydney-light-rail-network/L3/780L3)。

- 开场约 7 秒展示海港。按 5 或点「海港」返回 Circular Quay 并暂停，可在环形码头全景、悉尼歌剧院、海港大桥和轻轨站之间切换。按播放回到列车。点「航拍」后跳到 Central 可从空中看中央车站与钟楼，点「前窗」后选 Haymarket 可以看穿越桥洞的过程。
- 点击扬声器或按 S 启用或关闭环境声、车轮、电机、会车声、门铃和英文语音。默认静音。报站后自动恢复环境音量。
- 点击底部站名直达进站前。拖动进度条定位，空格播放或暂停。允许 0.5、1、2、4 倍速。语音保持原速。
- 鼠标或单指拖动旋转。滚轮或双指缩放。按 1 至 4 切换机位。M 显示北向地图，H 隐藏控制栏。
- 岛式站台和侧式站台分别控制开门方向。对向列车为模拟班次。

## 构建和检查

在 george 目录使用 Node.js 运行 node bundle.cjs，会重新生成 site/index.html，无需安装 npm 包。node verify.cjs 每隔 20 毫秒检查双向运行曲线及停车条件。schedule.js 设定停站时间和模拟速度。core.js、architecture.js、street.js 与 tram.js 生成场景。ride.js 控制相机、动画和界面，map.js 控制跟随地图。

音效由 sound.js 通过 Web Audio 实时合成。audio 目录下的四十二个 24 kHz 单声道 WAV 已由 [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) 的 bf_emma 合成。替换同名文件后重新打包即可更换语音。5.wav 是起点提示 This is Circular Quay，0 到 4 为原有五站，6 与 7 为 Haymarket 和 Central Chalmers Street，8 至 13 为 Surry Hills 至 Randwick，14 至 18 为 ES Marks 至 Juniors Kingsford。可选的语音生成脚本需要另备 Kokoro ONNX 和 bf_emma 权重，重新构建网页不需要权重。未采用运营方录音，运行时不需要语音模型。

在 george 目录用 Python 3 和 Shapely 运行 python3 l2.py、python3 l3.py、python3 network.py，依次从随附底图生成两条线路并合并到 sydney.json。运行 python3 check.py 和 python3 check.py --l3 分别复算两条线路的南行站间总长。最后运行 node bundle.cjs。几何与地理位置使用局部 WGS84 切平面。沿街车辆、路灯、绿化和橱窗陈设为模拟布置。

## 来源与范围

- 地图数据、派生数据和建筑轮廓 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。原始 .osm 文件和 sydney.json 均随附。代表性轨道见 [北段](https://www.openstreetmap.org/way/720896377)、[中段](https://www.openstreetmap.org/way/700774593)、[南段](https://www.openstreetmap.org/way/701214527)。
- 站序参考 [Transport for NSW](https://transportnsw.info/sydney-lightrail-network-map)。外观参考 Wikimedia Commons 上的 [Bridge Street](https://commons.wikimedia.org/wiki/Category:Bridge_Street_light_rail_stop,_Sydney)、[Wynyard](https://commons.wikimedia.org/wiki/Category:Wynyard_light_rail_stop,_Sydney)、[QVB](https://commons.wikimedia.org/wiki/Category:Trams_at_QVB_light_rail_stop,_Sydney)、[Town Hall](https://commons.wikimedia.org/wiki/Category:Town_Hall_light_rail_stop,_Sydney) 及 [Chinatown](https://commons.wikimedia.org/wiki/Category:Chinatown_light_rail_stop,_Sydney) 照片。未嵌入照片。
- 地形做平面处理，地图部分站台轮廓与车身净空冲突，沿轨道中心线重构内缘。缺失的建筑高度按层数估算。立面、店招、架空线、车辆及行人采用艺术化简化。速度、线路时刻、广播和车站设施未按运营标准校准。运行 python3 life.py 从道路生成动画路径。两者需要 Shapely 2。
- Three.js r160 使用 MIT 许可，见 THREE-LICENSE.txt。

## 沿街店招

按 B 或点店铺图标。可搜店名、站名、东侧、西侧或「街景」。选中一项后，列车暂停，镜头对准店招，附近遮挡物在特写中暂时隐藏。拖动旋转、滚轮缩放，按空格继续走，按 Esc 回到原机位。目录中的右侧链接会打开外部网页，使用时需联网。

L2 / L3 共 290 项，另有 L1 沿线店面。Central 以南的 119 项来自 OSM，按最近立面匹配，未逐店核对街景。点击支线店铺可自动切线。原市区 171 项包括商店、餐厅、酒店和地标建筑。30 项参考 Google 街景可辨文字，取景年月标在目录中，点链接可进入对应街段，当前默认全景可能与参考月份不同。Town Hall 两项使用 2015 年 8 月影像，The Morrison 参考 2020 年 9 月，其余店招的街景参考为 2024 年。没有嵌入 Google 影像。其余条目据 OSM 商户或建筑记录及部分商家官网补充，未经逐店现场核实。招牌字体、尺寸、颜色和橱窗是风格化设计，店铺可能已经搬迁或停业。

- 运行 python3 stores.py 可用随附 OSM 文件提取中段店名候选。tenants.txt 与 extendedshops.py 记录筛选后的标注，包含南向坐标、街侧、样式、街景参考序号与招牌文字。python3 tenants.py 输出 tenants.json，其中 ref 以 n 和 w 区分 OSM 节点和轮廓，地图数据按前述 ODbL 许可提供。仅调整视觉可直接编辑 shops.js。directory.js 保存街景和商家链接。
- node fronts-test.cjs 检查匹配数、街侧、同面重叠、楼体边界及招牌对输入锚点的纵向位移。位移只反映建模时的调整。node bundle.cjs 可重新生成离线版。

## 新增路段与悉尼港

- [Transport for NSW 轻轨线路](https://transportnsw.info/travel-info/ways-to-get-around/light-rail/light-rail-services)与 [Central Chalmers Street 站点图](https://opendata.transport.nsw.gov.au/dataset/66d13e92-4453-4f07-9f5f-ce5e6417353d/resource/316fbd7f-b699-4aa1-888d-952bcbb356aa/download/central-chalmers-light-rail-stop-guide.pdf)用于核对站名和换乘位置。附加轨道仅供场景展示。列车运动按两条独立轨道的累计里程和站台投影生成。
- extensions.js 负责新增车站、码头、桥拱、列柱廊和钟楼。bay.py 从 harbour.osm 提取滨水建筑、树木及岸线，生成 bay.json。harbour.js 和 seafront.js 生成歌剧院曲面、大桥、港湾与水面反射。桥拱主要尺寸参见 [Transport for NSW](https://www.transport.nsw.gov.au/sites/default/files/media/documents/rww/projects/01documents/sydney-harbour-bridge/arch-units/sydney-harbour-bridge-arch-units-ref-main.pdf#page=17)。歌剧院屋顶、远景天际线、植被、车辆和船只为风格化建模，视觉中心根据地图选取。场景没有同步真实班次。
- Google 街景参考包括 [环形码头](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-33.861516%2C151.209918&heading=350)、[东岸看大桥](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-33.858288%2C151.213755&heading=336)、[Dawes Point 看歌剧院](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-33.855791%2C151.210232&heading=106)、[Haymarket](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-33.880656%2C151.204946&heading=252)、[Eddy Avenue](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-33.882017%2C151.206492&heading=119)与 [Chalmers Street](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-33.883685%2C151.208048&heading=205)。码头商户另参考 [Gateway 商户分布](https://www.gatewaysydney.com.au/-/media/retail-sites/gateway/files/gateway-directory.pdf)。

## 可选的本地校准

公开版使用 OSM 站位。受来源条款限制，仓库不附带校准所用的州交通图层、拟合偏移和报告。校准脚本仅供具备相应数据使用权限、持有与脚本匹配的原始图层快照的开发者本地使用。见 [英文说明](README.en.md)。原创代码使用 MIT 许可，地图与第三方材料遵循各自许可。

## 站牌与净空

使用 sh signs-check.sh 创建原始站位的三维场景，有本地校准数据时额外检查校准版。检查在合批前执行，用实际世界坐标比对 196 组站名牌、标志杆及电子屏和周围的建筑轮廓、雨棚、招牌、立柱等静态模型。站牌和支架作为一组，连接处允许接触。用轨道中心线到牌体水平投影的最近距离做车身净空检查，项目阈值 1.56 m。此检查不包含动态行人、列车在曲线上的完整扫掠范围及地标的自定义曲面。样式参考 Transport for NSW 的 Light Rail Stop Design Guideline 第 6 章，尺寸随现场空间及站名长度调整。
