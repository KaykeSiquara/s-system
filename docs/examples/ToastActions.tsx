import { Button, useToast } from "../../src";

// <ToastProvider> wraps the whole app once; useToast works anywhere inside it.
export default function ToastActions() {
  const toast = useToast();
  return (
    <div className="docs-row">
      <Button onClick={() => toast.show({ message: "Purchase request saved." })}>Save</Button>
      <Button
        onClick={() =>
          toast.show({
            message: "Quote removed.",
            action: { label: "Undo", onAction: () => toast.show({ tone: "info", message: "Quote restored." }) },
          })
        }
      >
        Remove quote
      </Button>
      <Button onClick={() => toast.show({ tone: "danger", message: "Could not reach the server." })}>
        Simulate a failure
      </Button>
    </div>
  );
}
