# 给未来的自己发射一颗星 · v3
[作品](../../future-star/) 包含浏览器端仪式与已生成的资源。原创程序合成，无第三方配乐。噪声采样与分层星空由 sky.py 生成，种子 2027。score.py 用种子 27418 生成分层立体声音频，22,050 Hz。
 
Python 3.9，NumPy 1.22.4、SciPy 1.7.3、Pillow。先运行 python sky.py，再运行 python score.py。输出 play/sky.js 和 play/score.js。调整了生成目录的创建方式，不写站点。浮点库与 WebP 编码器会影响字节。