import { useState, type FormEvent } from "react";
import {
  Alert,
  AlertTitle,
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@moonwitness/ui";
import { DEMO_ACCOUNT_PRESETS } from "./empireDb.js";
import { useEmpireStore } from "./EmpireStoreContext.js";

export function EmpireAuthDialog() {
  const {
    authDialogOpen,
    authDialogPrompt,
    closeAuthDialog,
    signIn,
    signInDemoRole,
    signUp,
  } = useEmpireStore();

  const [tab, setTab] = useState<string>("signin");
  const [email, setEmail] = useState("admin@a-l-l-a-h.com");
  const [password, setPassword] = useState("empire123");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSignIn(event: FormEvent) {
    event.preventDefault();
    setErrorMsg(null);
    const res = signIn(email, password);
    if (!res.ok) {
      setErrorMsg(res.error ?? "Unable to sign in.");
    }
  }

  function handleSignUp(event: FormEvent) {
    event.preventDefault();
    setErrorMsg(null);
    const res = signUp({
      name: regName,
      email: regEmail,
      password: regPassword,
    });
    if (!res.ok) {
      setErrorMsg(res.error ?? "Unable to create account.");
      return;
    }
    setRegName("");
    setRegEmail("");
    setRegPassword("");
  }

  return (
    <Dialog
      open={authDialogOpen}
      onOpenChange={(open) => {
        if (!open) {
          setErrorMsg(null);
          closeAuthDialog();
        }
      }}
    >
      <DialogContent className="empire-auth-dialog" data-testid="empire-auth-dialog">
        <DialogHeader>
          <DialogTitle>Empire Single Sign-On</DialogTitle>
          <DialogDescription>
            {authDialogPrompt ??
              "One account across Portal, all 9 Worlds, Community App, and Admin Dashboard. Session persists locally."}
          </DialogDescription>
        </DialogHeader>

        {/* ISS-0024: the auth surface must say plainly that it is a demo. */}
        <Alert variant="info" fx={false} data-testid="empire-auth-demo-notice">
          <AlertTitle>Demo authentication</AlertTitle>
          Accounts, roles, and sessions live only in this browser&apos;s
          localStorage — nothing is sent to a server. Never enter a real
          password.
        </Alert>

        {errorMsg ? (
          <Alert variant="destructive" title="Authentication notice">
            {errorMsg}
          </Alert>
        ) : null}

        <Tabs
          value={tab}
          onValueChange={(next) => {
            setTab(next);
            setErrorMsg(null);
          }}
        >
          <TabsList>
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Create Account</TabsTrigger>
          </TabsList>

          <TabsContent value="signin">
            <form className="empire-auth-form" onSubmit={handleSignIn} noValidate>
              <div className="empire-form-field">
                <Label htmlFor="empire-signin-email">Email</Label>
                <Input
                  id="empire-signin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@a-l-l-a-h.com"
                  autoComplete="email"
                  required
                />
              </div>
              <div className="empire-form-field">
                <Label htmlFor="empire-signin-password">Password</Label>
                <Input
                  id="empire-signin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="empire123"
                  autoComplete="current-password"
                  required
                />
              </div>
              <div className="empire-auth-actions">
                <Button type="submit" data-testid="empire-signin-submit">
                  Sign In
                </Button>
                <Button type="button" variant="outline" onClick={closeAuthDialog}>
                  Cancel
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form className="empire-auth-form" onSubmit={handleSignUp} noValidate>
              <div className="empire-form-field">
                <Label htmlFor="empire-signup-name">Display Name</Label>
                <Input
                  id="empire-signup-name"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Your name"
                  required
                />
              </div>
              <div className="empire-form-field">
                <Label htmlFor="empire-signup-email">Email</Label>
                <Input
                  id="empire-signup-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="you@a-l-l-a-h.com"
                  required
                />
              </div>
              <div className="empire-form-field">
                <Label htmlFor="empire-signup-password">Password</Label>
                <Input
                  id="empire-signup-password"
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                />
              </div>
              <div className="empire-auth-actions">
                <Button type="submit" variant="magenta" data-testid="empire-signup-submit">
                  Create Account
                </Button>
                <Button type="button" variant="outline" onClick={closeAuthDialog}>
                  Cancel
                </Button>
              </div>
            </form>
          </TabsContent>
        </Tabs>

        <div className="empire-demo-roles">
          <div className="empire-demo-roles-head">
            <span>Quick Demo Access (1-Click Sign-In)</span>
            <span>Password: empire123</span>
          </div>
          <div className="empire-demo-role-grid">
            {DEMO_ACCOUNT_PRESETS.map((preset) => (
              <button
                key={preset.role}
                type="button"
                className="empire-demo-role-btn"
                data-testid={`demo-login-${preset.role}`}
                onClick={() => {
                  setErrorMsg(null);
                  signInDemoRole(preset.role);
                }}
              >
                <div className="empire-demo-role-top">
                  <strong>{preset.label}</strong>
                  <Badge
                    size="sm"
                    variant={
                      preset.role === "admin"
                        ? "magenta"
                        : preset.role === "creator"
                          ? "cyan"
                          : "primary"
                    }
                  >
                    {preset.role}
                  </Badge>
                </div>
                <span className="empire-demo-role-sub">{preset.subtitle}</span>
                <span className="empire-demo-role-perm">{preset.permissions}</span>
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
