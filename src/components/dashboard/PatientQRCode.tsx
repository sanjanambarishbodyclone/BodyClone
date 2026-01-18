import { QRCodeSVG } from 'qrcode.react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { QrCode, Download } from "lucide-react";
import { useRef } from "react";

interface PatientQRCodeProps {
  userId: string;
  userName: string;
}

const PatientQRCode = ({ userId, userName }: PatientQRCodeProps) => {
  const qrRef = useRef<HTMLDivElement>(null);

  // Create a URL that links to the patient's profile (for authorized viewers)
  const patientProfileUrl = `${window.location.origin}/patient/${userId}`;
  
  // QR data containing patient identifier
  const qrData = JSON.stringify({
    type: 'bodyclone_patient',
    id: userId,
    name: userName,
    url: patientProfileUrl,
  });

  const handleDownload = () => {
    const svg = qrRef.current?.querySelector('svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = 400;
      canvas.height = 400;
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        const link = document.createElement('a');
        link.download = `bodyclone-qr-${userName.replace(/\s+/g, '-').toLowerCase()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-2 bg-background/80 backdrop-blur-sm hover:bg-primary/10 hover:border-primary/50"
        >
          <QrCode className="w-4 h-4" />
          <span className="hidden sm:inline">My QR Code</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center font-display">Patient QR Code</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center gap-6 py-6">
          <div 
            ref={qrRef}
            className="p-6 bg-white rounded-2xl shadow-lg border border-border"
          >
            <QRCodeSVG
              value={qrData}
              size={200}
              level="H"
              includeMargin={false}
              bgColor="#ffffff"
              fgColor="#1a365d"
            />
          </div>
          
          <div className="text-center space-y-2">
            <p className="font-semibold text-foreground">{userName}</p>
            <p className="text-sm text-muted-foreground">
              Scan this QR code to access your health records
            </p>
          </div>
          
          <Button onClick={handleDownload} className="gap-2">
            <Download className="w-4 h-4" />
            Download QR Code
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PatientQRCode;
