# 硅上之流 · 晶圆抛光实验室

[运行源码](../../cmp-lab/) · [物理计算](../../cmp-lab/model.js) · [数值检查](check.cjs)

从仓库副本打开 cmp-lab/index.html 进入第一章，#lab 直达自由实验。课程跨页跳转不会保存进度。浏览器端原生 JS、CSS 和 HTML，无需构建、训练或第三方数据。course.js 提供课程，app.js 负责交互和绘图。仓库根运行 node source/cmp-lab/check.cjs（Node 20+）。脚本只读取本仓库数值核心，输出 JSON。预期标准工况中心去除 100 nm、边缘约 114.648 nm、整片 U 约 6.83%。输出的 ms 为当前机器计算耗时，非物理时间。

## 物理与教学取舍
- 第一章两处等面积，每轮平均去除 30 nm，两处为 30±βΔh/2 nm。用 β=1−√0.2 做两次，台阶依次为 100、44.72、20 nm。按等滑速与相同 K 理解，额外接触压力份额随台阶下降。此反馈为自设演示规则，未拟合真实垫。平均去除相同且无局部接触差异时台阶不变。第二章焦平面 ±30 nm 为教学阈值，无光学求解。
- 盘半径 0.36 m，偏心 d=(0.20,0) m，晶圆半径 R=0.15 m。两轴固定。右、上为正，逆时针正。v=ωp ẑ×d+(ωp−ωw)ẑ×r，ω=2π rpm/60。材料点 r(t) 随载具转动。画面显示最终位置，沿轨迹回溯初始角。每个整圈和余圈分别做 48 段双点 Gauss 积分，按圈数加权，零转速与零时长取连续极限。整圈部分按半径复用结果。
- 单一均质膜 Preston 关系 dh_removed/dt=K P |v|。K=100×10⁻⁹/(60×10000×0.2×2π) Pa⁻¹，为了让标准片恰去除 100 nm 而设。压强 kPa 乘 1000，m/s 乘 60×10⁹ 得 nm/min。实际去除上限是初膜厚，膜底后不推算第二材料。压力为轴对称有效接触压力，边缘百分比作二次插值，未固定总力。U=(max−min)/(2 mean) 的去除量统计使用 81×81 圆内点等权，零均值不定义。不同色图各自标明范围，跨图请比较数字。径向剖面沿右半径，局部时段未必轴对称。
- 液膜为独立牛顿流体平行板算例，由 μu″=dp/dx、u(0)=0、u(h)=U 积分，u=Uy/h−(dp/dx)y(h−y)/(2μ)。剪切为 μu′。非多相 CFD，不模拟垫孔、磨粒、反应、温度或压力耦合。设备图慢放，铜终点和三点交接为独立示意，不能从图样唯一确定故障。实际工序依具体产品与集成方案变化。

## 核验过的来源
- 芯片制造与后续光刻背景，ASML [六道工序](https://www.asml.com/en/company/stories/2021/semiconductor-manufacturing-process-steps)、[制造概览](https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made)。不作为具体 CMP 数值来源。
- Noh、Saka、Chun，[A Mechanical Model for Erosion in Copper Chemical-Mechanical Polishing](https://web.mit.edu/cmp/publications/papers/noh_final.pdf#page=3)，Fig. 3 与式 1–4，对应相对滑速、Preston 与整圈平均。这里采用式 1 并直接计算有符号速度差。
- Lai 学位论文 [第 2 章](https://web.mit.edu/cmp/publications/thesis/jiunyulai/ch2.pdf)，接触状态与 Preston 系数；[第 5 章](https://web.mit.edu/cmp/publications/thesis/jiunyulai/ch5.pdf)，铜凹陷及过抛。
- Lai、Saka、Chun，[Evolution of Copper-Oxide Damascene Structures in Chemical Mechanical Polishing I. Contact Mechanics Modeling](https://web.mit.edu/cmp/publications/papers/electrochemical1.pdf#page=2)，DOI [10.1149/1.1420707](https://doi.org/10.1149/1.1420707)。定性启发，不直接复制其模型或图。
- Michigan LNF 两个链接及 Lee 论文站点未能成功读取，未作为最终版的核验依据。