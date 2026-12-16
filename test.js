/* eslint-disable react/prop-types */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
  TextField,
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import FileUploadCard from "@/components/elements/FileUploadCard";
import { useSelector } from "react-redux";
import { config } from "@/config/config";
import { useLocation } from "react-router-dom";
import { API_DEFAULT_CC_RECIPIENTS } from "../../constants/appConstants";

function fileToObjectUrl(file) {
  if (!file) return null;
  return URL.createObjectURL(file);
}

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export default function FabScreenshotCaptureDialog({
  dialogTitle = "Raise a bug/issue",
  category = "SELFIE",
  subCategory = "screenshot",
  referenceId = "",
  uploadType = "screenshot",
  onSubmit, // optional: (file, responseData) => void
  onlyFabOnCreateLoanPage = false,
  reportIssueOpen,
  setReportIssueOpen,
}) {
  const [open, setOpen] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [captureError, setCaptureError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const { state } = useLocation();
  const { userData } = useSelector((state) => state.auth);

  const userEmailFromStore = useSelector(
    (state) => state?.auth?.userInfo?.userid,
  );

  const leadIdFromRedux = useSelector(
    (state) => state?.auth?.leadData?.lead_id,
  );

  const environmentLabel = useMemo(() => {
    const env = import.meta.env.VITE_APP_ENV;
    return env === "prod" ? "PROD" : "UAT";
  }, []);

  const path = window?.location?.pathname?.toLowerCase?.() || "";

  const pageLabel = useMemo(() => {
    const containsMatch = [
      { needle: "/create-loan", value: "QDE" },
      { needle: "/loan-application", value: "DDE" },
      { needle: "/eligibility", value: "DDE" },
      { needle: "/banking", value: "DDE" },
      { needle: "/employment", value: "DDE" },
      { needle: "/kyc/external", value: "DDE" },
      { needle: "/reference/add", value: "DDE" },
      { needle: "/add-visitor", value: "DDE" },
      { needle: "/recent-loan-application", value: "Recent Loan Applications" },
      { needle: "/dashboard-access", value: "Dashboard Access" },
      { needle: "/document-submission", value: "DDE" },
      { needle: "/other-documents/other", value: "DDE" },
      { needle: "/credit-queue", value: "DDE" },
      { needle: "/add-visit", value: "DDE" },
      { needle: "/loan-summary", value: "DDE" },
      { needle: "/user-profile", value: "Profile" },
      { needle: "/cmr-report/cmr", value: "DDE" },
    ];
    if (!path || path === "/") return "Dashboard";
    for (const { needle, value } of containsMatch) {
      if (path.includes(needle)) return value;
    }
    return "NA";
  }, [path]);

  const loanTypeFromRedux = useSelector(
    (state) => state?.auth?.leadData?.loan_type,
  );
  const inferredLoanType = loanTypeFromRedux || state?.leadDetail?.loan_type;

  const computedTitleValue = useMemo(() => {
    const leadOrAppNo = leadIdFromRedux
      ? String(leadIdFromRedux)
      : state?.leadDetail?.application_no || undefined;
    return `${environmentLabel} | ${pageLabel} ${inferredLoanType ? "|" : ""} ${inferredLoanType || ""} ${leadOrAppNo ? "|" : ""} ${leadOrAppNo || ""}`;
  }, [leadIdFromRedux, environmentLabel, pageLabel, inferredLoanType, state]);

  const form = useForm({
    defaultValues: {
      evidence: null,
      title: computedTitleValue,
      reporterEmail: userEmailFromStore ?? "",
      ccEmails: [],
      issueDescription: "",
      cc_email: "",
    },
  });

  const { control, setValue, getValues } = form;
  const objectUrlRef = useRef(null);

  const shouldShowFab = useMemo(() => {
    if (!onlyFabOnCreateLoanPage) return true;
    return window?.location?.pathname?.includes("/create-loan");
  }, [onlyFabOnCreateLoanPage]);

  useEffect(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (!selectedFile) return undefined;

    objectUrlRef.current = fileToObjectUrl(selectedFile);

    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, [selectedFile]);

  const handleCapture = useCallback(async () => {
    setCaptureError("");
    setSuccessMessage("");
    setCapturing(true);
    try {
      await new Promise((r) => setTimeout(r, 0));

      const canvas = await html2canvas(document.body, {
        useCORS: true,
        backgroundColor: "white",
        logging: false,
        scale: 1,
        scrollX: 0,
        scrollY: 0,
        windowWidth: document.documentElement.scrollWidth,
        windowHeight: document.documentElement.scrollHeight,
      });

      const blob = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png"),
      );

      if (!blob) {
        setCaptureError("Unable to capture screenshot. Please try again.");
        return;
      }

      const file = new File([blob], `screenshot_${Date.now()}.png`, {
        type: "image/png",
      });

      setSelectedFile(file);
      setValue("evidence", file);
      setOpen(true);
    } catch (e) {
      setCaptureError("Screenshot capture failed. Please try again.");
      console.error(e);
    } finally {
      setCapturing(false);
    }
  }, [setValue]);

  const handleAddManually = useCallback(
    (e) => {
      const file = e?.target?.files?.[0];
      e.target.value = "";
      if (!file) return;
      setSelectedFile(file);
      setValue("evidence", file);
    },
    [setValue],
  );

  const fileInputId = useMemo(() => `upload_evidence_0`, []);

  const handleClose = () => {
    setOpen(false);
    form.reset();
    setCaptureError("");
    setSuccessMessage("");
    setSubmitting(false);
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setSelectedFile(null);
    setValue("issueDescription", "");
    setValue("evidence", null);
    setReportIssueOpen?.(false);
  };

  const fileSubmit = useCallback(async () => {
    setCaptureError("");
    setSuccessMessage("");

    // 1. Validate description
    const trimmedIssueDescription =
      getValues("issueDescription")?.trim?.() ?? "";
    if (!trimmedIssueDescription) {
      await form.trigger("issueDescription");
      return;
    }

    // 2. Validate screenshot
    const evidenceValue = getValues("evidence");
    if (!evidenceValue || !(evidenceValue instanceof File)) {
      setCaptureError("Please attach a screenshot/image before submitting.");
      return;
    }

    // 3. Validate CC emails
    const cc_mail = (getValues("cc_email") || "")
      .split(",")
      .map((mail) => mail.trim())
      .filter(Boolean);

    const invalidMail = cc_mail.find((mail) => !EMAIL_REGEX.test(mail));
    if (invalidMail) {
      setCaptureError(`Invalid CC email: ${invalidMail}`);
      return;
    }

    // 4. Build payload
    const payload = {
      email: userData?.emailID ?? "",
      summary: computedTitleValue,
      description: trimmedIssueDescription,
      lead_application_no: leadIdFromRedux ? String(leadIdFromRedux) : "",
      app_stage_parent: pageLabel,
      zone: state?.leadDetail?.zone || "",
      source_branch: state?.leadDetail?.branch || "",
      contact_no: userData?.mobileNo,
      priority: "High",
      recipients: API_DEFAULT_CC_RECIPIENTS.concat(cc_mail),
      attachment: evidenceValue.name,
    };

    const form_data = new FormData();
    form_data.append("data", JSON.stringify(payload));
    form_data.append("file", evidenceValue);

    // 5. Call API
    setSubmitting(true);
    try {
      const response = await fetch(
        config.JIRA_TICKET_RAISE +
          config.API_ENDPOINTS.JIRA_TICKET.RAISE_JIRA_TICKET,
        {
          method: "POST",
          body: form_data,
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_JIRA_TICKET_TOKEN}`,
          },
        },
      );

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        setCaptureError(
          data?.detail?.message ||
            data?.message ||
            `Failed to raise issue (status ${response.status}). Please try again.`,
        );
        return;
      }

      const ticketKey =
        data?.ticket_key || data?.detail?.existing_tickets?.join(", ") || "";
      setSuccessMessage(
        `${ticketKey ? ticketKey + ": " : ""}Jira issue raised successfully. Please check your email for updates.`,
      );
      onSubmit?.(evidenceValue, data);
    } catch (e) {
      console.error(e);
      setCaptureError(
        "Failed to raise issue. Please check your network and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }, [
    form,
    getValues,
    onSubmit,
    computedTitleValue,
    leadIdFromRedux,
    pageLabel,
    state,
    userData,
  ]);

  const shouldRenderFab = shouldShowFab;
  const shouldRenderDialog = Boolean(reportIssueOpen) || shouldShowFab;

  useEffect(() => {
    if (reportIssueOpen) {
      handleCapture();
    }
  }, [reportIssueOpen]);

  if (!shouldRenderFab && !shouldRenderDialog) return null;

  const busy = submitting || capturing;

  return (
    <>
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle padding={"13px 13px !important"}>{dialogTitle}</DialogTitle>

        <DialogContent>
          <Stack spacing={2}>
            <Box>
              <input
                id={fileInputId}
                type="file"
                accept="image/*,application/pdf"
                hidden
                onChange={handleAddManually}
              />
            </Box>

            <Stack spacing={2}>
              <Stack direction="row" spacing={2}>
                <TextField
                  fullWidth
                  label="Title"
                  value={computedTitleValue}
                  disabled
                  required
                  style={{ padding: "10px 10px !important" }}
                />
              </Stack>

              <Controller
                name="cc_email"
                control={control}
                defaultValue=""
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="CC Email"
                    placeholder="Enter email addresses to CC (comma-separated)"
                    disabled={Boolean(successMessage)}
                  />
                )}
              />

              <Controller
                name="issueDescription"
                control={control}
                defaultValue=""
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Issue Description"
                    required
                    multiline
                    minRows={3}
                    placeholder="Enter any additional Issue Description..."
                    error={Boolean(error)}
                    helperText={error ? "Issue Description is required" : ""}
                    disabled={Boolean(successMessage)}
                  />
                )}
              />
            </Stack>

            <FileUploadCard
              control={control}
              name="evidence"
              label="Screenshot"
              category={category}
              subCategory={subCategory}
              referenceId={referenceId}
              uploadType={uploadType}
              canUpload={true}
              uploadOnSelect={false}
              allowDelete={true}
              onlyImages={true}
              allowPdf={false}
              uploadApi={null}
              finalUploadApi={null}
              disabled={false}
            />

            {captureError ? (
              <Typography color="error" variant="body2">
                {captureError}
              </Typography>
            ) : null}

            {successMessage ? (
              <Typography color="success.main" variant="body2">
                {successMessage}
              </Typography>
            ) : null}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 2.5, pb: 2.5 }}>
          <Button onClick={handleClose} variant="outlined" disabled={submitting}>
            {successMessage ? "Close" : "Cancel"}
          </Button>

          {!successMessage && (
            <Button
              onClick={fileSubmit}
              variant="contained"
              loading={busy}
              disabled={busy}
            >
              Submit
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}

There's no RTK Query and no showAlert. Errors show in red inside the dialog, and success shows in green with the Submit button hidden. Everything else works as before.