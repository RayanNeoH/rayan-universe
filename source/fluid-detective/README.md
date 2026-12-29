# 流体侦探 · v5 公开版
Python 3.9.12，NumPy 1.22.4，SciPy 1.7.3，MKL 与 OMP 各 1 线程。创建 data、tests 空目录。jets.py 前向传播导数及空间拉普拉斯，再反向计算参数梯度。L-BFGS-B 优化。导出和验证采用本目录路径，去除旧版本文件依赖。
 
## 公开实验 · Burgers 正问题
运行 python burgers.py 和 python export_b.py 后运行 python validate.py。将 release/index.html.txt 复制为 release/index.html 后打开，选择训练迭代或物理时间。网络为 4→28→28→28→1 全连接 tanh 隐藏层、线性输出。输入含 x、2t−1、asinh(60x)/5 和 tanh(22x)。采样坐标由固定种子重新生成。最终模型每隔 0.0125 查询一次，共 81 帧。uₜ + u uₓ − (0.01/π) uₓₓ = 0，x∈[−1,1]、t∈[0,1]，初始 −sin(πx)，端点为零。采样种子 708，初始化 942，1800 个方程点、初值及边界各 160 点。目标为方程 MSE 加两项各 5 倍的约束 MSE。3500 轮、17 档。Cole–Hopf 独立网格相对 L² 约 1.009%。参考 [DeepXDE](https://deepxde.readthedocs.io/en/v1.13.1/demos/pinn_forward/burgers.html)，上游软件 LGPL-2.1，未复制其实现。
 
## 独立本地算法 · 圆柱反问题 · 公开版提供模型推理
仅在有权使用时从 [Raissi 数据目录](https://github.com/maziarraissi/PINNs/tree/master/main/Data) 获取 cylinder_nektar_wake.mat，放为 data/wake.mat。脚本内校验 SHA256。运行 python wake.py、python export.py、python validate.py --wake。此步骤保留原训练与数值复算能力，输出仅供本地，公开前端不会加载这些文件。
 
前 21 帧，观测采样种子 1773，网络种子 331。相同 1530 个稀疏速度观测，4×36 tanh。速度数据损失，PINN 另加 0.2 倍的动量及连续性残差平方均值。Vₜ+(V·∇)V+∇p−νΔV=0，∇·V=0。每帧 p 减去空间均值。3000 轮，13 对存档。留帧速度相对 L² 为纯数据 0.830%、PINN 0.767%，同帧未测点分别为 1.057%、1.093%，ν≈0.0100598。区间内插，不是未来外推。
 
文献、原项目与 MIT 原文见 [NOTICE](release/NOTICE.txt)。上述 MIT 仅核实软件和文档。公开推理版只带训练参数与汇总指标，不含外部数据、采样索引、局部误差或参考场。不要把生成的数据自动公开。
## v9 · [公开圆柱推理版](../../fluid-detective/wake.html)
[论文](https://doi.org/10.1016/j.jcp.2018.10.045) · [研究项目](https://maziarraissi.github.io/PINNs/) · [原数据文件页](https://github.com/maziarraissi/PINNs/blob/master/main/Data/cylinder_nektar_wake.mat)。软件 MIT 许可不作为原始数值数据的再分发许可。训练及页面实现独立编写。

在本目录独立副本中按上文准备环境和合法取得的数据。运行 python wake.py 后直接运行 python export_public.py，后者只读取两组自训 NPY 参数及 JSON 训练摘要，不依赖 MAT 或 export.py 产物。把生成的 release/networks.js 与仓库 fluid-detective/ 下的 wake.html、wake.css、infer.js、style.css 放在同一目录。旧 export.py 与 validate.py --wake 只作本地研究，禁止混入公开包。不同数值库可能改变优化轨迹。初始步与 12 个训练存档均由训练回调实际保存。

浏览器直接计算 73×41 自建等距网格，时刻间隔 0.1。每个网络 4251 个参数，输入 ((x−4.5)/2,y,t−1)，输出 u,v,p。速度基线的压力头未监督，页面不用。导数随 tanh 前传，涡度为 vₓ−uᵧ。PINN 另学习一个黏性系数，限制 [0,0.1]。相对压力逐帧减显示网格均值。两模型差异是速度向量差的模，不是真值误差。指标为原训练的汇总统计，浏览器不加载验证集。
