import os
from pathlib import Path
from PIL import Image, ImageDraw

def create_sample_animal_image(filename: Path, animal_name: str, bg_color: tuple, pattern: str = None):
    """
    Generates a mock wildlife image with visual shapes and text overlays using PIL
    to enable easy diagnostic testing of the Animal Classifier.
    """
    # Create color base image (512x512)
    img = Image.new('RGB', (512, 512), color=bg_color)
    draw = ImageDraw.Draw(img)
    
    # Draw characteristic patterns based on animal
    if pattern == "stripes":
        # Draw dark tiger stripes
        for x in range(50, 480, 60):
            draw.polygon([(x, 50), (x+15, 50), (x-30, 460), (x-45, 460)], fill=(20, 20, 20))
    elif pattern == "spots":
        # Draw cheetah spots
        for x in range(60, 460, 80):
            for y in range(60, 460, 80):
                draw.ellipse([x, y, x+25, y+25], fill=(20, 20, 20))
                draw.ellipse([x+40, y+40, x+55, y+55], fill=(20, 20, 20))
    elif pattern == "tusks":
        # Draw elephant tusks
        draw.ellipse([180, 220, 330, 370], fill=(120, 120, 125)) # Head
        draw.arc([160, 320, 220, 420], start=0, end=185, fill=(255, 255, 255), width=10) # Left tusk
        draw.arc([290, 320, 350, 420], start=350, end=180, fill=(255, 255, 255), width=10) # Right tusk
    elif pattern == "panda_ears":
        # Draw panda eyes & ears
        draw.ellipse([156, 120, 356, 320], fill=(245, 245, 245)) # Face
        draw.ellipse([136, 90, 206, 160], fill=(20, 20, 20)) # Left Ear
        draw.ellipse([306, 90, 376, 160], fill=(20, 20, 20)) # Right Ear
        draw.ellipse([186, 180, 226, 230], fill=(20, 20, 20)) # Left Eye patch
        draw.ellipse([286, 180, 326, 230], fill=(20, 20, 20)) # Right Eye patch
    elif pattern == "pouch":
        # Draw kangaroo pouch outline
        draw.ellipse([150, 150, 362, 450], fill=(180, 110, 50)) # Body
        draw.arc([180, 260, 332, 410], start=0, end=180, fill=(220, 160, 90), width=6) # Pouch line
    elif pattern == "mane":
        # Draw lion mane
        draw.ellipse([130, 130, 382, 382], fill=(150, 75, 0)) # Mane
        draw.ellipse([170, 170, 342, 342], fill=(212, 175, 55)) # Face

    # Add text labels
    draw.text((20, 20), "AURA WILDLIFE SYSTEM - PORTFOLIO SAMPLE", fill=(255, 255, 255))
    draw.text((20, 45), f"SPECIES TARGET: {animal_name.upper()}", fill=(240, 240, 240))
    draw.text((20, 70), f"SAMPLE FILE ID: {animal_name[:3].upper()}_TEST_SCAN", fill=(240, 240, 240))
    
    # Save file
    img.save(filename)
    print(f"Created sample animal image: {filename.name}")

def main():
    dataset_dir = Path(__file__).resolve().parent
    dataset_dir.mkdir(parents=True, exist_ok=True)
    
    create_sample_animal_image(dataset_dir / "lion.jpg", "Lion", (212, 175, 55), "mane")
    create_sample_animal_image(dataset_dir / "tiger.jpg", "Tiger", (230, 120, 20), "stripes")
    create_sample_animal_image(dataset_dir / "cheetah.jpg", "Cheetah", (244, 208, 63), "spots")
    create_sample_animal_image(dataset_dir / "elephant.jpg", "African Elephant", (128, 139, 150), "tusks")
    create_sample_animal_image(dataset_dir / "panda.jpg", "Giant Panda", (20, 20, 20), "panda_ears")
    create_sample_animal_image(dataset_dir / "kangaroo.jpg", "Red Kangaroo", (190, 120, 50), "pouch")

if __name__ == "__main__":
    main()
