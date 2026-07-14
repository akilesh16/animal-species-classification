import torch
import torch.nn as nn
import torchvision.models as models

class AnimalClassifier(nn.Module):
    """
    Animal Species Classification model utilizing MobileNetV2 as a backbone.
    Optimized for lightweight, real-time inference on CPU targets.
    """
    def __init__(self, num_classes: int = 6, pretrained: bool = True):
        super(AnimalClassifier, self).__init__()
        if pretrained:
            # Import weights enum safely
            from torchvision.models import MobileNet_V2_Weights
            self.backbone = models.mobilenet_v2(weights=MobileNet_V2_Weights.DEFAULT)
            # Freeze features layers for efficient transfer learning on CPU
            for param in self.backbone.features.parameters():
                param.requires_grad = False
        else:
            self.backbone = models.mobilenet_v2(weights=None)
        
        # Replace the classifier layer with a custom classification head
        in_features = self.backbone.classifier[1].in_features
        self.backbone.classifier = nn.Sequential(
            nn.Dropout(0.3),
            nn.Linear(in_features, 256),
            nn.ReLU(),
            nn.Dropout(0.4),
            nn.Linear(256, num_classes)
        )
        
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.backbone(x)
