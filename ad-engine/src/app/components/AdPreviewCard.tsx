import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Copy, Eye } from "lucide-react";
import { useState } from "react";

interface AdPreviewCardProps {
  platform: "google" | "meta";
  headline: string;
  description: string;
  displayUrl?: string;
  finalUrl?: string;
  imageUrl?: string;
  onEdit?: () => void;
  onPreview?: () => void;
}

export function AdPreviewCard({
  platform,
  headline,
  description,
  displayUrl = "pestcontrol.com",
  finalUrl = "https://pestcontrol.com/quote",
  imageUrl,
  onEdit,
  onPreview,
}: AdPreviewCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(`${headline}\n${description}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="p-6 border-border/50 hover:border-primary/30 transition-colors">
      <div className="space-y-4">
        {/* Platform Badge */}
        <div className="flex items-center justify-between">
          <Badge
            variant={platform === "google" ? "default" : "outline"}
            className={platform === "google" ? "bg-primary" : "border-primary"}
          >
            {platform === "google" ? "Google Search Ad" : "Meta/Instagram Ad"}
          </Badge>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopy}
              title={copied ? "Copied!" : "Copy to clipboard"}
            >
              <Copy className="w-4 h-4" />
            </Button>
            {onPreview && (
              <Button size="sm" variant="ghost" onClick={onPreview}>
                <Eye className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Google Search Ad Preview */}
        {platform === "google" && (
          <div className="space-y-2 bg-secondary/50 p-4 rounded-lg">
            <div className="text-sm text-muted-foreground">{displayUrl}</div>
            <div className="text-blue-600 font-semibold text-lg hover:underline cursor-pointer">
              {headline}
            </div>
            <div className="text-sm text-foreground">{description}</div>
            <div className="text-xs text-green-700 flex items-center gap-1">
              📍 Call to action · +2 more lines
            </div>
          </div>
        )}

        {/* Meta/Instagram Ad Preview */}
        {platform === "meta" && (
          <div className="space-y-3 bg-secondary/50 p-4 rounded-lg">
            <div className="flex gap-3">
              {imageUrl ? (
                <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center text-xs">
                  <img
                    src={imageUrl}
                    alt="Ad"
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
              ) : (
                <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center text-xs text-muted-foreground">
                  Image
                </div>
              )}
              <div className="flex-1 space-y-2">
                <div className="font-semibold text-sm">{headline}</div>
                <div className="text-xs text-muted-foreground line-clamp-2">
                  {description}
                </div>
              </div>
            </div>
            <div>
              <Button size="sm" className="w-full bg-primary text-white">
                Learn More
              </Button>
            </div>
          </div>
        )}

        {/* Copy Section */}
        <div className="space-y-2">
          <div>
            <label className="text-xs font-semibold text-muted-foreground">HEADLINE</label>
            <div className="text-sm mt-1 p-2 bg-background rounded border border-border">
              {headline}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">DESCRIPTION</label>
            <div className="text-sm mt-1 p-2 bg-background rounded border border-border line-clamp-3">
              {description}
            </div>
          </div>
        </div>

        {/* Edit Button */}
        {onEdit && (
          <Button variant="outline" className="w-full" onClick={onEdit}>
            Edit Copy
          </Button>
        )}
      </div>
    </Card>
  );
}
