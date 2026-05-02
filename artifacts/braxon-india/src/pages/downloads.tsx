import { useListDownloads } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { DownloadCloud, Monitor, AppWindow, Apple, Terminal } from "lucide-react";

export default function Downloads() {
  const { data: downloads, isLoading } = useListDownloads();

  const getOsIcon = (os: string) => {
    switch (os.toLowerCase()) {
      case "windows": return <AppWindow className="h-4 w-4" />;
      case "macos": return <Apple className="h-4 w-4" />;
      case "linux": return <Terminal className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <DownloadCloud className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">Software & Drivers</h1>
        <p className="text-lg text-muted-foreground">
          Download the latest firmware, configuration software, and manuals for your Braxon macropad. Fully compatible with VIA and QMK.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl bg-secondary" />
          ))}
        </div>
      ) : !downloads || downloads.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-2xl bg-secondary/10">
          <p className="text-muted-foreground">No downloads available at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {downloads.map(download => (
            <div key={download.id} className="bg-card border border-border rounded-2xl p-6 flex flex-col justify-between hover:border-primary/30 transition-colors">
              <div className="mb-6">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <h3 className="font-bold text-xl text-foreground">{download.name}</h3>
                  <Badge variant="outline" className="bg-secondary text-secondary-foreground font-mono flex gap-1 items-center shrink-0">
                    {getOsIcon(download.os)} {download.os}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-4">{download.description}</p>
                <div className="flex gap-4 text-xs font-mono text-muted-foreground">
                  <span className="bg-secondary px-2 py-1 rounded">v{download.version}</span>
                  <span className="bg-secondary px-2 py-1 rounded">{download.fileSize}</span>
                </div>
              </div>
              <Button className="w-full" asChild>
                <a href={download.fileUrl} target="_blank" rel="noreferrer">
                  <DownloadCloud className="mr-2 h-4 w-4" /> Download
                </a>
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-24 p-8 md:p-12 rounded-3xl bg-secondary/30 border border-border">
        <h2 className="text-2xl font-bold text-foreground mb-4">Using VIA Web?</h2>
        <p className="text-muted-foreground mb-6 max-w-2xl">
          You don't always need to download software. All Braxon macropads support VIA Web instantly. Just open Chrome, connect your device, and start mapping keys.
        </p>
        <Button variant="outline" className="border-primary text-primary hover:bg-primary/10">
          Open VIA Web <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function ChevronRight(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}
