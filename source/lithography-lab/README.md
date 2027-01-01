# 以光刻芯 · 纳米光刻实验室

[原生页面与完整代码](../../lithography-lab/) · [数值核心](../../lithography-lab/optics.js) · [独立断言](check.cjs)

仓库副本双击 lithography-lab/index.html。无需安装依赖。可选复算在仓库根执行 node source/lithography-lab/check.cjs（Node 20+）。只读取同仓库的数值核心，输出到终端。实验在页面内存中运行。课程跨页返回定位第六章，不跨页保存答题进度。

lesson.js 管理八章，tools.js 负责交互。#studio 直达画室。用全透、全遮、正弦和点扩散验证频率截止与能量。测试中的宽度按格点计，每格 8 nm。

## 原创源码与模型
index.html 和 lab.css 是离线界面，lesson.js 管理章节与步骤，tools.js 实现仪器与交互，optics.js 是可独立测试的数值核心。无需打包器。
- 第一章只演示几何缩小。数值实验均以晶圆面等效二元振幅 M 表示掩模。平面波正入射、单色相干、n=1。128² 格点，Δx=Δy=8 nm，边长 1024 nm。整幅周期延拓，无补零，靠边图案可能从另一侧影响成像。频率间距 1/1024 cycles/nm，Nyquist 为 0.0625 cycles/nm。
- 正向 FFT 不缩放，逆变换除 128²。令 ρ²=fx²+fy²，P=1[ρ≤NA/λ₀]。I=|IFFT(FFT(M) P exp(−iπλ₀ z ρ²))|²，λ₀ 与离焦 z 以 nm 计。NA 是数值孔径。图中频谱为中心化对数振幅。全透光强为 1，显示上限 1.5 不参与判定。正胶相对剂量 D·I≥0.4 时显影开口。忽略胶厚、化学扩散、矢量场、部分相干、像差与反射掩模三维效应。近轴标量相位在大角度下尤其有限。
- 行对比度为 (最大光强−最小光强)/(最大光强+最小光强)。单段开口且两头有阈值交点才用线性插值估计 CD，插值小数不代表亚像素制造精度。Rayleigh 的 k₁λ/NA 用 k₁=0.5 举例，独立于实算 CD。
- IoU 为交并面积比，空并集无定义。工艺窗以掩模为目标，离焦 −400 到 +400 nm 每 100 nm 一行或列，剂量 0.4 到 2 每 0.2 一格，共 81 个离散组合，IoU≥70% 为教学通过。反向设计则固定目标 112 nm，扫描 48–208 nm 共 11 个宽度，要求四邻域导通且 IoU≥73%。接触孔 64 nm 见方，至少 3072 nm² 覆盖目标且不碰邻盘。虚拟电测假设开口理想填充，不描述完整 CMOS 或真实工厂规格。
 
## 事实与教学参考
ASML 光刻原理 https://www.asml.com/en/technology/lithography-principles
分辨率 https://www.asml.com/en/technology/lithography-principles/rayleigh-criterion
光源 https://www.asml.com/en/technology/lithography-principles/light-and-lasers
光学系统 https://www.asml.com/en/technology/lithography-principles/lenses-and-mirrors
套刻 https://www.asml.com/en/technology/lithography-principles/measuring-accuracy
计算光刻 https://www.asml.com/en/products/computational-lithography
MIT OCW 2.71 傅里叶光学 https://ocw.mit.edu/courses/2-71-optics-spring-2014/4b53a5747f9b58b9b73b2bbcc39945f0_MIT2_71S14_lec16_notes.pdf
以上为扩展阅读。没有复制商业图像、模型或工艺参数表。