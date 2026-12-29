# 潮生 · v7
[浏览器源程序](../../tide/) · [模型公式](../../tide/formula.js) · [科学诊断](../../tide/science.js)。以周期域谱方法对流扩散，二维 NS 有 ω = Δψ，u = (−ψᵧ, ψₓ)，ωₜ + u·∇ω = νΔω − αω，另有落笔脉冲。QG、SQG、垂向 Boussinesq 分别使用自身反演与不变量。
 
在当前目录创建 tmp 空目录。运行 node zero.js、node numeric.js、python independent.py。Node 22，Python 3.9、NumPy 1.22.4。使用源码中的固定默认参数和解析单模，四模型检查，70 项数值测试与 18 组对照。独立复算最大差小于 10⁻¹⁴。测试指向站点原有 core.js，产物仅写 tmp。没有复制展区图像，原有出处见各展区。
 
科学背景参考 [Boffetta & Musacchio 2010](https://doi.org/10.1103/PhysRevE.82.016307) 与 [GFDL SQG](https://www.gfdl.noaa.gov/surface-quasi-geostrophic-turbulence/)。