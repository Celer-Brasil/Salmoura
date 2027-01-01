#pragma once
// O replay e o blob usam os mesmos limites do fundo assado.
#define C3D_BG_WIDTH 704
#define C3D_BG_HEIGHT 528
#define C3D_NAVIGATION
#define C3D_FAST_PAINT
#define C3D_HALOS
#define C3D_LANTERN
// A regra do proximo quadro roda enquanto o painel troca de buffer.
#define C3D_PIPELINE
// Reservar espaco para a agua e a textura sem ampliar a arena na S31.
// Projecao e luz por vertice nos dois nucleos. Conferido na exportacao.
#define C3D_MAX_VERTICES 1024
#define C3D_MAX_TRIANGLES 2000
// Duas faixas de oito linhas cabem na SRAM de trabalho do driver.
#define C3D_MAX_WIDTH 704
#define C3D_STRIP_HEIGHT 8
#define C3D_LIGHT_SHADOWS
#define C3D_SHADERS
#define C3D_WATER_PERSPECTIVE
#define C3D_REFLECTIONS
#define C3D_MIPMAPS
#define C3D_DITHER_SKY
#define C3D_SKY_HORIZON
#define C3D_TEXTURE_TRIS 96
