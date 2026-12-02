# Three.js 本地展示依赖

版本固定为 Three.js 0.161.0（官方标签 r161），未修改第三方模块源码。

本地保存 build/three.module.js、GLTFLoader、DRACOLoader、RoomEnvironment、BufferGeometryUtils 和 Draco 解码器，避免展示模型依赖外部 CDN 在线请求。网站入口 importmap 指向本地 Three.js；中文模型 URL、用户 GLB 以及图片材质仍保持原文件。

Three.js 使用 MIT 许可证，正文见本目录 LICENSE；Draco 解码器使用 Apache 2.0，正文见 examples/jsm/libs/draco/LICENSE。各文件下载来源、字节数和 SHA-256 见本地依赖来源与校验.json。JSDelivr 核心库下载出现 EOF 时，采用同一固定版本的 UNPKG 或官方 GitHub r161 文件，不调整库版本。
