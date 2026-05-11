"use client";

import * as LabelPrimitive from "@radix-ui/react-label";
import { Controller, FormProvider, useFormContext } from "react-hook-form";

import { cn } from "@/lib/utils";

const Form = FormProvider;

function FormField(props) {
  return <Controller {...props} />;
}

function FormItem({ className, ...props }) {
  return <div className={cn("space-y-2", className)} {...props} />;
}

function FormLabel({ className, ...props }) {
  return (
    <LabelPrimitive.Root
      className={cn("text-sm font-medium leading-none", className)}
      {...props}
    />
  );
}

function FormControl({ ...props }) {
  return <div {...props} />;
}

function FormDescription({ className, ...props }) {
  return (
    <p className={cn("text-sm text-muted-foreground", className)} {...props} />
  );
}

function FormMessage({ name, className, ...props }) {
  const {
    formState: { errors },
  } = useFormContext();
  const body = name ? errors[name]?.message : undefined;

  if (!body) {
    return null;
  }

  return (
    <p className={cn("text-sm font-medium text-destructive", className)} {...props}>
      {String(body)}
    </p>
  );
}

export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
};
