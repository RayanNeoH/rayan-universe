# 潮生 · v7
[浏览器源程序](../../tide/) · [模型公式](../../tide/formula.js) · [科学诊断](../../tide/science.js)。以周期域谱方法对流扩散，二维 NS 有 ω = Δψ，u = (−ψᵧ, ψₓ)，ωₜ + u·∇ω = νΔω − αω，另有落笔脉冲。QG、SQG、垂向 Boussinesq 分别使用自身反演与不变量。
 
在当前目录创建 tmp 空目录。运行 node zero.js、node numeric.js、python independent.py。Node 22，Python 3.9、NumPy 1.22.4。使用源码中的固定默认参数和解析单模，四模型检查，70 项数值测试与 18 组对照。独立复算最大差小于 10⁻¹⁴。测试指向站点原有 core.js，产物仅写 tmp。没有复制展区图像，原有出处见各展区。
 
科学背景参考 [Boffetta & Musacchio 2010](https://doi.org/10.1103/PhysRevE.82.016307) 与 [GFDL SQG](https://www.gfdl.noaa.gov/surface-quasi-geostrophic-turbulence/)。

## 画室 → 预见海洋
[保存面板](../../tide/export.js) 的「预测这片海」通过 [同源联动](../../tide/link.js) 交给 [初值工作台](../../ocean-forecast/desk.js)。限 128² NS，传递当前 ω，不传染料。画室暂停留在当前页，点「返回原画室」恢复原作。离线可用内嵌页面，也可下载格点 CSV 后手动导入。新实验 t=0，ν=0.008，无外力，不沿用原来的拖曳、时间或黏性。[方法与验证](../ocean-forecast/) 。
