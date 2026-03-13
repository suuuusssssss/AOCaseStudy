import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { MoreHorizontal, Pause, Play, Trash2, Edit } from "lucide-react";
import { Campaign } from "../context/CampaignContext";

interface CampaignTableProps {
  campaigns: Campaign[];
  onPause?: (campaignId: string) => void;
  onResume?: (campaignId: string) => void;
  onEdit?: (campaign: Campaign) => void;
  onDelete?: (campaignId: string) => void;
}

export function CampaignTable({
  campaigns,
  onPause,
  onResume,
  onEdit,
  onDelete,
}: CampaignTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const ctr = (campaign: Campaign) => {
    if (campaign.clicks === 0) return "0.00%";
    return (((campaign.clicks / campaign.impressions) * 100).toFixed(2) + "%");
  };

  const cpc = (campaign: Campaign) => {
    if (campaign.clicks === 0) return "$0.00";
    return ("$" + (campaign.totalSpend / campaign.clicks).toFixed(2));
  };

  const formatCurrency = (value: number) => {
    return "$" + value.toFixed(2);
  };

  const formatNumber = (value: number) => {
    return value.toLocaleString();
  };

  const getPlatformBadge = (platform: string) => {
    if (platform === "both") {
      return (
        <div className="flex gap-1">
          <Badge variant="outline" className="text-xs">
            Google
          </Badge>
          <Badge variant="outline" className="text-xs">
            Meta
          </Badge>
        </div>
      );
    }
    return (
      <Badge variant={platform === "google" ? "default" : "outline"} className="text-xs">
        {platform === "google" ? "Google" : "Meta"}
      </Badge>
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "paused":
        return "bg-yellow-100 text-yellow-800";
      case "ended":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/50">
              <TableHead>Campaign</TableHead>
              <TableHead>Zone</TableHead>
              <TableHead>Pest Type</TableHead>
              <TableHead>Platform</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Daily Budget</TableHead>
              <TableHead className="text-right">Spend</TableHead>
              <TableHead className="text-right">Impressions</TableHead>
              <TableHead className="text-right">Clicks</TableHead>
              <TableHead className="text-right">CTR</TableHead>
              <TableHead className="text-right">CPC</TableHead>
              <TableHead className="text-right">Conversions</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {campaigns.length === 0 ? (
              <TableRow>
                <TableCell colSpan={13} className="text-center py-8 text-muted-foreground">
                  No campaigns yet. Create one to get started.
                </TableCell>
              </TableRow>
            ) : (
              campaigns.map((campaign) => (
                <TableRow
                  key={campaign.id}
                  className="hover:bg-secondary/30 cursor-pointer"
                  onClick={() =>
                    setExpandedId(expandedId === campaign.id ? null : campaign.id)
                  }
                >
                  <TableCell className="font-semibold">{campaign.name}</TableCell>
                  <TableCell>{campaign.zone}</TableCell>
                  <TableCell>{campaign.pestType}</TableCell>
                  <TableCell>{getPlatformBadge(campaign.platform)}</TableCell>
                  <TableCell>
                    <Badge className={`text-xs ${getStatusColor(campaign.status)}`}>
                      {campaign.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(campaign.dailyBudget)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(campaign.totalSpend)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatNumber(campaign.impressions)}
                  </TableCell>
                  <TableCell className="text-right">{formatNumber(campaign.clicks)}</TableCell>
                  <TableCell className="text-right text-primary font-semibold">
                    {ctr(campaign)}
                  </TableCell>
                  <TableCell className="text-right">{cpc(campaign)}</TableCell>
                  <TableCell className="text-right">{campaign.conversions}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {campaign.status === "active" ? (
                          <DropdownMenuItem
                            onClick={() => {
                              onPause?.(campaign.id);
                            }}
                          >
                            <Pause className="w-4 h-4 mr-2" />
                            Pause
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem
                            onClick={() => {
                              onResume?.(campaign.id);
                            }}
                          >
                            <Play className="w-4 h-4 mr-2" />
                            Resume
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() => {
                            onEdit?.(campaign);
                          }}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            onDelete?.(campaign.id);
                          }}
                          className="text-destructive"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
