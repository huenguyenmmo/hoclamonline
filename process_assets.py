import sys
import os
from PIL import Image
import numpy as np

base_dir = r"D:\THIẾT KẾ WEBSITE\hoclamonline"
public_dir = os.path.join(base_dir, "public")
os.makedirs(public_dir, exist_ok=True)

# 1. PROCESS LOGO
logo_src = r"C:\Users\Admin\.gemini\antigravity\brain\d91cd231-9ad7-4e01-bb49-d18e4f04bc20\.user_uploaded\media_1794194244543_10006534.jpg"
logo_img = Image.open(logo_src).convert("RGBA")

# Bounding box of content:
crop_box = (70, 56, 965, 278)
cropped_logo = logo_img.crop(crop_box)
arr = np.array(cropped_logo, dtype=np.float32)

# Background color sampling
bg = np.array([4.0, 66.0, 119.0])
dist = np.linalg.norm(arr[:, :, :3] - bg, axis=2)

# Smooth alpha transition
alpha = np.clip((dist - 12.0) / (28.0 - 12.0), 0.0, 1.0) * 255.0

result_arr = arr.copy()
result_arr[:, :, 3] = alpha
result_logo = Image.fromarray(result_arr.astype(np.uint8), mode='RGBA')

logo_out = os.path.join(public_dir, "logo-v2.png")
result_logo.save(logo_out)
print("Saved logo-v2.png with dimensions:", result_logo.size)

# Also save an uncropped version on exact #0C4E80 background if needed
blue_logo = cropped_logo.convert("RGB")
blue_arr = np.array(blue_logo)
# Replace background near bg with #0C4E80 (12, 78, 128)
mask = dist < 20
blue_arr[mask] = [12, 78, 128]
# For transition zone 20 to 30: blend
blend_factor = np.clip((dist - 15.0) / 15.0, 0.0, 1.0)[:, :, None]
final_blue_arr = (blend_factor * blue_arr + (1.0 - blend_factor) * np.array([12, 78, 128])).astype(np.uint8)
final_blue_img = Image.fromarray(final_blue_arr)
final_blue_img.save(os.path.join(public_dir, "logo-v2-solid.png"))
print("Saved logo-v2-solid.png")

# 2. PROCESS GIFT BOX
gift_src = r"C:\Users\Admin\.gemini\antigravity\brain\d91cd231-9ad7-4e01-bb49-d18e4f04bc20\.user_uploaded\media_1794196108873_87a6d559.jpg"
gift_img = Image.open(gift_src).convert("RGBA")
gift_arr = np.array(gift_img, dtype=np.float32)

# Let's inspect the fake transparent checkerboard background
# In fake png checkerboards, pixels are alternating white (~255, 255, 255) and light grey (~204, 204, 204)
# Outside the gift box, the checkerboard is either light grey or pure white.
# But inside the gift box, the box itself is white, and the ribbon is red!
# Let's measure where the gift box is:
# The gift box has a distinct border and shadow.
# Let's do a flood fill or mask from the 4 corners:
# Corners are purely checkerboard.
print("Gift box size:", gift_img.size)

# Flood fill alpha from corners
from collections import deque

h, w = gift_arr.shape[:2]
visited = np.zeros((h, w), dtype=bool)
# Check whether a pixel is background checkerboard:
# Checkerboard pixels have low saturation and brightness >= 180 (usually 204 or 255)
# R ~ G ~ B within 5 units, and R >= 170
rgb = gift_arr[:, :, :3]
r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
max_diff = np.maximum(np.maximum(np.abs(r - g), np.abs(r - b)), np.abs(g - b))
is_grey_white = (max_diff < 15) & (r > 175)

queue = deque()
# Add border pixels that are grey_white
for x in range(w):
    if is_grey_white[0, x]: queue.append((0, x)); visited[0, x] = True
    if is_grey_white[h-1, x]: queue.append((h-1, x)); visited[h-1, x] = True
for y in range(h):
    if is_grey_white[y, 0]: queue.append((y, 0)); visited[y, 0] = True
    if is_grey_white[y, w-1]: queue.append((y, w-1)); visited[y, w-1] = True

while queue:
    cy, cx = queue.popleft()
    for ny, nx in ((cy-1, cx), (cy+1, cx), (cy, cx-1), (cy, cx+1)):
        if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
            if is_grey_white[ny, nx]:
                visited[ny, nx] = True
                queue.append((ny, nx))

gift_result_arr = gift_arr.copy()
# Pixels visited by flood fill from border get alpha = 0
gift_result_arr[visited, 3] = 0

gift_res_img = Image.fromarray(gift_result_arr.astype(np.uint8), mode='RGBA')
gift_out = os.path.join(public_dir, "gift-box.png")
gift_res_img.save(gift_out)
print("Saved gift-box.png with transparent background, dimensions:", gift_res_img.size)
