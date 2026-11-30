import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/** Stand-in for a screen that isn't built yet. `spec` points at its section in design/. */
export function Placeholder({ title, spec, children }: { title: string; spec: string; children?: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>
          Not built yet. Spec: <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{spec}</code> in design/, wireframe on the canvas.
        </CardDescription>
      </CardHeader>
      {children && <CardContent>{children}</CardContent>}
    </Card>
  );
}
