"use client";
import React, { useState } from "react";
import { TextField } from "@gideonjr/ui/text-field";
import { Checkbox } from "@gideonjr/ui/checkbox";
import { Button } from "@gideonjr/ui/button";

export function Profile() {
  const [name, setName] = useState("Gideon Jr.");
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState("idle");
  const invalid = status === "invalid";
  function edit() {
    if (status !== "idle") setStatus("idle");
  }
  return (
    <form
      noValidate
      style={{
        fontFamily: "Inter, system-ui, sans-serif",
        color: "var(--gj-color-ink)",
        display: "grid",
        gap: 18,
        width: "min(364px, 100%)",
      }}
      onSubmit={(e) => {
        e.preventDefault();
        setStatus(
          name.trim().length < 2
            ? "invalid"
            : status === "failed"
              ? "saved"
              : "failed",
        );
      }}
    >
      <h2 style={{ margin: 0 }}>Edit profile</h2>
      <TextField
        label="Display name"
        value={name}
        onChange={(v) => {
          setName(v);
          edit();
        }}
        description="This name appears on your profile."
        error={invalid ? "Enter at least two characters." : undefined}
      />
      <Checkbox
        isSelected={show}
        onChange={(v) => {
          setShow(v);
          edit();
        }}
      >
        Show my name on my profile
      </Checkbox>
      <div
        role="status"
        style={{
          fontSize: 14,
          color:
            status === "saved"
              ? "var(--gj-color-action)"
              : "var(--gj-color-error)",
        }}
      >
        {status === "failed"
          ? "Couldn’t save. Your edit is still here."
          : status === "saved"
            ? "Changes saved."
            : invalid
              ? "Check the display name."
              : ""}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
        <Button
          variant="secondary"
          onPress={() => {
            setName("Gideon Jr.");
            setShow(false);
            edit();
          }}
        >
          Cancel
        </Button>
        <Button type="submit">
          {status === "failed" ? "Try again" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
