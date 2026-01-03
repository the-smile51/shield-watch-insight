import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { Shield, Smartphone, Copy, CheckCircle } from "lucide-react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

interface TwoFactorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEnabled: boolean;
  onStatusChange: (enabled: boolean) => void;
}

export function TwoFactorDialog({ open, onOpenChange, isEnabled, onStatusChange }: TwoFactorDialogProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"setup" | "verify" | "disable">(isEnabled ? "disable" : "setup");
  const [qrCode, setQrCode] = useState<string>("");
  const [secret, setSecret] = useState<string>("");
  const [factorId, setFactorId] = useState<string>("");
  const [verificationCode, setVerificationCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open && !isEnabled) {
      enrollMFA();
    }
    if (open && isEnabled) {
      setStep("disable");
    }
  }, [open, isEnabled]);

  const enrollMFA = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Authenticator App",
      });

      if (error) throw error;

      if (data) {
        setQrCode(data.totp.qr_code);
        setSecret(data.totp.secret);
        setFactorId(data.id);
        setStep("verify");
      }
    } catch (error: any) {
      toast({
        title: t("common.error"),
        description: error.message || t("2fa.setup.error"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const verifyAndEnable = async () => {
    if (verificationCode.length !== 6) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.mfa.challengeAndVerify({
        factorId,
        code: verificationCode,
      });

      if (error) throw error;

      toast({
        title: t("common.success"),
        description: t("2fa.setup.success"),
      });
      
      onStatusChange(true);
      onOpenChange(false);
      setVerificationCode("");
    } catch (error: any) {
      toast({
        title: t("common.error"),
        description: error.message || t("2fa.setup.error"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const disableMFA = async () => {
    if (verificationCode.length !== 6) return;

    setLoading(true);
    try {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const totpFactor = factors?.totp?.[0];

      if (totpFactor) {
        const { error } = await supabase.auth.mfa.unenroll({
          factorId: totpFactor.id,
        });

        if (error) throw error;
      }

      toast({
        title: t("common.success"),
        description: "2FA has been disabled",
      });
      
      onStatusChange(false);
      onOpenChange(false);
      setVerificationCode("");
    } catch (error: any) {
      toast({
        title: t("common.error"),
        description: error.message || "Failed to disable 2FA",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copySecret = () => {
    navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            {isEnabled ? t("2fa.disable.title") : t("2fa.setup.title")}
          </DialogTitle>
          <DialogDescription>
            {isEnabled ? t("2fa.disable.description") : "Secure your account with TOTP authentication"}
          </DialogDescription>
        </DialogHeader>

        {step === "verify" && !isEnabled && (
          <div className="space-y-6 mt-4">
            {/* Step 1: QR Code */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">
                  1
                </div>
                {t("2fa.setup.step1")}
              </div>
              <p className="text-sm text-muted-foreground ms-8">
                {t("2fa.setup.step1Desc")}
              </p>
              
              <div className="flex justify-center p-4 bg-white rounded-xl mx-8">
                {qrCode && (
                  <img src={qrCode} alt="QR Code" className="w-48 h-48" />
                )}
              </div>

              {/* Manual entry option */}
              <div className="mx-8 p-3 bg-secondary/50 rounded-lg">
                <p className="text-xs text-muted-foreground mb-2">Or enter this code manually:</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono bg-background p-2 rounded break-all">
                    {secret}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={copySecret}
                    className="shrink-0"
                  >
                    {copied ? (
                      <CheckCircle className="h-4 w-4 text-success" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Step 2: Verification */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">
                  2
                </div>
                {t("2fa.setup.step2")}
              </div>
              <p className="text-sm text-muted-foreground ms-8">
                {t("2fa.setup.step2Desc")}
              </p>
              
              <div className="flex justify-center mx-8">
                <InputOTP
                  maxLength={6}
                  value={verificationCode}
                  onChange={(value) => setVerificationCode(value)}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                {t("common.cancel")}
              </Button>
              <Button 
                onClick={verifyAndEnable} 
                disabled={loading || verificationCode.length !== 6}
                className="btn-primary-glow"
              >
                {loading ? t("common.loading") : t("2fa.setup.verify")}
              </Button>
            </div>
          </div>
        )}

        {step === "disable" && isEnabled && (
          <div className="space-y-6 mt-4">
            <div className="flex items-center gap-3 p-4 bg-destructive/10 border border-destructive/30 rounded-xl">
              <Smartphone className="h-5 w-5 text-destructive" />
              <p className="text-sm">
                Enter the 6-digit code from your authenticator app to disable 2FA
              </p>
            </div>

            <div className="flex justify-center">
              <InputOTP
                maxLength={6}
                value={verificationCode}
                onChange={(value) => setVerificationCode(value)}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                {t("common.cancel")}
              </Button>
              <Button 
                variant="destructive"
                onClick={disableMFA} 
                disabled={loading || verificationCode.length !== 6}
              >
                {loading ? t("common.loading") : t("2fa.disable.confirm")}
              </Button>
            </div>
          </div>
        )}

        {loading && step === "setup" && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
