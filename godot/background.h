#pragma once
// O replay e o blob usam os mesmos limites do fundo assado.
#define C3D_BG_WIDTH 704
#define C3D_BG_HEIGHT 528
// Reservar espaco para a agua e a textura sem ampliar a arena na S31.
#define C3D_MAX_TRIANGLES 2700
// Duas faixas de quatro linhas cabem na SRAM de trabalho do driver.
#define C3D_STRIP_HEIGHT 4
#define C3D_SHADERS
#define C3D_WATER_PERSPECTIVE
#define C3D_REFLECTIONS
#define C3D_MIPMAPS
#define C3D_DITHER_SKY
#define C3D_SKY_HORIZON
#define C3D_TEXTURE_TRIS 96
