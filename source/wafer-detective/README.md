# 硅晶侦探 · 晶圆良率实验室

[原生页面与完整代码](../../wafer-detective/) · [数值核心](../../wafer-detective/physics.js) · [独立断言](check.cjs)

仓库副本双击 wafer-detective/index.html。无需安装依赖。可选复算在仓库根执行 node source/wafer-detective/check.cjs（Node 20+）。只读取同仓库的数值核心，输出到终端。实验在页面内存中运行。课程跨页返回定位第六章，不跨页保存答题进度。

十二章课程由 lessons.js、scene.js、course.js 驱动。#chapter6 进入光刻，#fab、#lab、#cases 分别打开晶圆检查、良率沙盒和五案。app.js 组织实验。
300 mm 圆片仅计完整方形晶粒。均匀独立致命缺陷假设下，面积 A（cm²）、密度 D（cm⁻²）给出 λ=AD，良率 exp(−λ)。比较固定种子 2027 的 100 片与理论值。非均匀情形取各晶粒通过概率均值。p 图用基准不合格总数除以受检总数估计 p̄，控制限 p̄±3√(p̄(1−p̄)/n) 截至 [0,1]。相关性会破坏二项假设。控制限不等于规格限，合成案例不提供生产建议。

[ASML 制造概览](https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made) · [NIST p 图](https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc332.htm) · [NIST 不合格单位](https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc331.htm)
