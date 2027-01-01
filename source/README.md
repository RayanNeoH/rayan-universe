# Rayan’s Universe · 源码与复现实验
v7 在以下公开基线上新增三个实验与复算代码 ·  [4fd5bf9](https://github.com/RayanNeoH/rayan-universe/tree/4fd5bf98c6a70bb175633ce9c38c3709052b2b7b)。下列前四项直接复用仓库已有页面、数值核心和资源。另三项是独立实验的源程序（流体侦探含 Burgers 和圆柱模型推理），页面模板需要在本地工作副本中恢复文件名。本站与源码目录无需后台或账户。
 
|项目|阅读入口|内容|
|---|---|---|
|星舰主页|[注册表](../registry.js) · [校验](universe/)|作品索引|
|未来之星|[运行代码](../future-star/) · [生成脚本](future-star/)|声景与星空|
|潮生|[求解器](../tide/core.js) · [复算](turbulence-atelier/)|周期流场|
|引力弹弓|[轨道](../gravity-slingshot/orbit.js) · [验证](gravity-slingshot/)|引力与轨迹|
|墨迹|[训练](mnist-ink/)|CNN 与 MLP|
|神经园丁|[反向传播](neural-garden/)|二分类网络|
|流体侦探|[训练](fluid-detective/)|Burgers 与圆柱尾流|
 
在仓库的独立本地副本内，切换到对应的 source 子目录执行各自 README 命令。网页源码模板 index.html.txt 请复制为同目录 index.html。仅在本地生成数据与权重，勿将运行后的工作目录整体提交。验证使用 Python 3.9.12、Node 22.16；按各项目选择独立环境。硬件和依赖版本可能改变数值轨迹及运行时间。
 
算法参考和许可逐项列出。没有为站点原创代码另行授予统一开源许可；参考项目和数据的许可仅适用于相应材料。

复算前建议将 gitignore.example 复制为本目录下的 .gitignore。模板内回宇宙链接按正式站点目录组织，本地恢复时单独打开作品即可。禁止提交原始数据、检查点、运行结果或个人信息。

## v8 · 镜像星系
[预见海洋 · 双生流场](ocean-forecast/) · [浏览器源码](../ocean-forecast/) · [潮生交接](../tide/link.js)。从合成初值、训练到盲测与权重导出。

## 硅谷 · 造芯与光刻
- [硅晶侦探 · 晶圆良率实验室](wafer-detective/)　十二章造芯课、统计沙盒和五案
- [以光刻芯 · 纳米光刻实验室](lithography-lab/)　八章光学实验、自由画室与反向设计

两款作品的运行文件就是源码，无需构建或下载数据。

## 晶圆抛光
[硅上之流 · 晶圆抛光实验室](cmp-lab/) · [数值核心](../cmp-lab/model.js) · 八章课程与自由实验
