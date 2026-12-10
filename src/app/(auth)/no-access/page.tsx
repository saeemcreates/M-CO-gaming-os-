import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { requireSessionUser } from "@/server/auth/session";

export default async function NoAccessPage() {
  const user = await requireSessionUser("/no-access");
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>No café linked to this account</CardTitle>
          <CardDescription>
            {user.email} is signed in but is not a member of any café yet. Ask the café owner to invite you, or contact
            M&amp;Co support.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action="/auth/sign-out" method="post">
            <Button type="submit" variant="outline">
              Sign out
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
