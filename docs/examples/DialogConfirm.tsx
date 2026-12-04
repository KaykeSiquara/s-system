import { useState } from "react";
import { Button, Dialog, useToast } from "../../src";

export default function DialogConfirm() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Delete request
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete this purchase request?"
        description="The 4 quotes and the agent's comparison are deleted too. This cannot be undone."
        actions={
          <>
            <Button
              variant="danger"
              onClick={() => {
                setOpen(false);
                toast.show({ message: "Request deleted." });
              }}
            >
              Delete
            </Button>
            {/* Last, so it gets focus when the dialog opens. */}
            <Button onClick={() => setOpen(false)}>Keep request</Button>
          </>
        }
      />
    </>
  );
}
