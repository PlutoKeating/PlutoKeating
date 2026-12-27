# 画、墙纸与截图

画由本机的开源模型 FLUX.2 klein 4B 生成（stable-diffusion.cpp，Vulkan），以 JellIt 官网的花卉底图作笔触参照。成品已入库，构建网站不需要这些工具。

1. `paint.sh`：每幅画的描述与种子。
2. `prepare-images.py <截图目录> 名称=画.png …`：抹掉细深线、把裸纸调成纯白、裁边，写出 `site/art/*.webp` 与 `sizes.json`。
3. `portrait-shadow.py <画.png> <输出.png>`：把头像照片里真实的影子叠到首屏画上，再交给第 2 步裁边。
4. `make-textures.py <含 pk-sprig-*.png 的目录>`：生成纸、木、布，用手绘枝条印墙纸。
5. `subset-font.py <LXGWWenKai-Medium.ttf>`：裁剪标题字体。

需要 Python 3 与 numpy、scipy、Pillow、fonttools、brotli。
