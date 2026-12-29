# 预见海洋 · 双生流场 / v7
镜像星系 · [运行版及浏览器源代码](../../ocean-forecast/) · [潮生交接](../../tide/link.js)

## 任务与适用范围
周期域 [0,2π)² 上无外力、无量纲二维不可压缩流。ωₜ + u·∇ω = νΔω，Δψ=ω，u=(−ψᵧ,ψₓ)，ν=.008。零均流、零均涡度。时间间隔 ΔT=.16，50 步至 t=8。合成数据，无海洋实测或访客数据。画室交接只取 NS 涡度，保留振幅，去均值后 Fourier 投影至 |kₓ|,|kᵧ|≤10。固定新参数，从 t=0 另起实验。

[数值参考](../../ocean-forecast/stability.js) 用 64² 伪谱 RK4、矩形 2/3 截断 K=21，按平流与扩散限制细分步长。投影回 32² 比较。E=⟨|u|²⟩/2，Z=⟨ω²⟩/2。全分辨率 dE/dt=−2νZ，投影带仍有跨截止交换。浏览器有计算预算，失败时停止，无条件稳定性不成立。离线 adaptive.py 的批次共享保守步长，浏览器逐例选步。

FNO 输入 (ω,u,v,.36ωₓ,.36ωᵧ)/σ，σ=.6366490559906329 来自初代训练集。宽 8，三层点态与 Fourier 混合、SiLU 激活，|kₓ|,|kᵧ|≤7 的 113 个独立模态及共轭，43,464 个实自由参数。解析扩散跳连叠加 ΔTσ 倍投影残差。训练回放读取历史记录，物理时间播放用冻结权重。旧版训练与基准有固定步长 h=.04，只用于其原定样本和历史对照。强场验证请看 adaptive.py 和 eval7.py。

## 从零重建
在仓库的独立工作副本中进入 source/ocean-forecast。保留 ../../ocean-forecast/ 页面源文件，用来打包界面。只需 Python 3.9、NumPy 1.21.5（原运行组合，兼容环境可另行验证），建议设置 MKL_NUM_THREADS=1、OMP_NUM_THREADS=1、OPENBLAS_NUM_THREADS=1。脚本最多启动 6 个工作进程。每行执行成功后再继续。

```sh
python prepare.py
python validate.py
python generate.py
python train.py
python cnn.py
python evaluate.py
python diffusion.py
python bundle.py
python generate_new.py
python research.py
python score.py
python export_study.py
python adaptive.py
python tune.py
python eval7.py
python export_v7.py
```

- ns.py、model.py 实现初值、数值积分、网络与反传。generate.py 生成训练轨迹 0–199、验证 200–223，train.py 训练单步 FNO，cnn.py 训练 CNN，evaluate.py 测试 224–255 和额外压力样本。diffusion.py 检验混合模初始导数与纯扩散基线。bundle.py 写出 data.js。
- generate_new.py、research.py 生成研究室样本并从随机权重训练各对照，含有限差分梯度自检。score.py 在 2000–2031 上评价，export_study.py 生成研究室权重与读数。可单独运行 replay.py 复现旧固定步强场失败。
- tune.py **不是独立训练入口**。它从 research.py 生成的 study/roll671.npz、roll672.npz、roll673.npz 起步。每个种子对照普通 96 条（5000–5095）和混合 48+48 条（5000–5047、5200–5247），五步递推反传，批量 3，Adam 600 次。每 100 步含初态在 5400–5407、5500–5507 上按第十步平均相对误差选取权重。独立测试每组 16 条。eval7.py 逐步输出存活数和存活样本的相对 L² 等量。非有限或峰值超过 100 排除出该步及后续均值。
- export_v7.py 生成 generated/release/。读取公开运行版的静态界面及 new.js 后段交互代码，所有模型参数来自上述训练产物。网页增强组用种子 671。复制该目录作为独立构建，接回站点时保留相邻 tide/ 与主页。不要上传工作目录中的 data/、study/、qa/、generated/、v7/ 或缓存。训练耗时、浮点结果和选中轮次可因环境改变。

## 模型卡 · 第 50 步平均相对 L²
对每个样本计算 ‖预测−参考‖₂/‖参考‖₂。下表为历史独立测试的组均值（%），初代单模型，其余三种子平均。浏览器单例不代表总体。

|初值|初代|原五步|普通微调|混合增强|
|---|---:|---:|---:|---:|
|普通 6000–6015|72.18|16.64|15.02|24.87|
|强场 6100–6115|223.64|100.01|95.40|55.23|

强场有改善，普通组有代价。有限输出不保证准确。历史验证中正弦强场 A=4、6 的 50 步内浏览器参考相对 128² 同带积分最大差分别约 0.53%、0.83%。不能据此保证任意手绘场精度。

## 方法和权利
[Li 等，Fourier Neural Operator](https://arxiv.org/abs/2010.08895) · [NeuralOperator 项目](https://github.com/neuraloperator/neuraloperator) · [PDE-Refiner](https://arxiv.org/abs/2308.05732)（长期稳定性背景）。方法参考，未引入上述项目代码、权重或论文图表。训练与浏览器计算为独立实现。外部依赖 [NumPy](https://numpy.org/doc/stable/license.html) 依其 BSD 许可另行安装，不随包分发。不为仓库或其他作品新增许可。