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
import { useLocation } from "react-router-dom";

// ================== CONFIG (dummy) ==================
const JIRA_API_URL = "https://dummy-api.example.com/ticket/create-with-attachment";
const DEFAULT_CC_RECIPIENTS = []; // e.g. ["team@company.com"]
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

// ================== API FUNCTION ==================
async function raiseJiraTicket(payload, file, token) {
  const formData = new FormData();
  formData.append("data", JSON.stringify(payload));
  if (file) formData.append("file", file);

  try {
    const response = await fetch(JIRA_API_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        data,
        error:
          data?.detail?.message ||
          data?.message ||
          `Request failed with status ${response.status}`,
      };
    }
    return { ok: true, status: response.status, data, error: null };
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      error: "Network error. Please check your connection and try again.",
    };
  }
}

// ================== COMPONENT ==================
export default function FabScreenshotCaptureDialog({
  token = "DUMMY_TOKEN_123",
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
  const loanTypeFromRedux = useSelector(
    (state) => state?.auth?.leadData?.loan_type,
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

  // Manage preview URL for selected file
  useEffect(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (!selectedFile) return undefined;
    objectUrlRef.current = URL.createObjectURL(selectedFile);
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, [selectedFile]);

  // Take screenshot of the page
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
      console.error(e);
      setCaptureError("Screenshot capture failed. Please try again.");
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

  const handleClose = () => {
    setOpen(false);
    form.reset();
    setCaptureError("");
    setSuccessMessage("");
    setSubmitting(false);
    setSelectedFile(null);
    setValue("issueDescription", "");
    setValue("evidence", null);
    setReportIssueOpen?.(false);
  };

  // Submit
  const fileSubmit = useCallback(async () => {
    setCaptureError("");
    setSuccessMessage("");

    // 1. Description
    const description = getValues("issueDescription")?.trim?.() ?? "";
    if (!description) {
      await form.trigger("issueDescription");
      return;
    }

    // 2. Screenshot
    const evidence = getValues("evidence");
    if (!evidence || !(evidence instanceof File)) {
      setCaptureError("Please attach a screenshot/image before submitting.");
      return;
    }

    // 3. CC emails
    const ccList = (getValues("cc_email") || "")
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);
    const invalidMail = ccList.find((m) => !EMAIL_REGEX.test(m));
    if (invalidMail) {
      setCaptureError(`Invalid CC email: ${invalidMail}`);
      return;
    }

    // 4. Payload
    const payload = {
      email: userData?.emailID ?? "",
      summary: computedTitleValue,
      description,
      lead_application_no: leadIdFromRedux ? String(leadIdFromRedux) : "",
      app_stage_parent: pageLabel,
      zone: state?.leadDetail?.zone || "",
      source_branch: state?.leadDetail?.branch || "",
      contact_no: userData?.mobileNo,
      priority: "High",
      recipients: DEFAULT_CC_RECIPIENTS.concat(ccList),
      attachment: evidence.name,
    };

    // 5. API call
    setSubmitting(true);
    const result = await raiseJiraTicket(payload, evidence, token);
    setSubmitting(false);

    if (!result.ok) {
      setCaptureError(result.error);
      return;
    }

    const ticketKey =
      result.data?.ticket_key ||
      result.data?.detail?.existing_tickets?.join(", ") ||
      "";
    setSuccessMessage(
      `${ticketKey ? ticketKey + ": " : ""}Jira issue raised successfully. Please check your email for updates.`,
    );
    onSubmit?.(evidence, result.data);
  }, [
    form,
    getValues,
    onSubmit,
    computedTitleValue,
    leadIdFromRedux,
    pageLabel,
    state,
    userData,
    token,
  ]);

  // Open dialog when triggered from outside (e.g. header menu)
  useEffect(() => {
    if (reportIssueOpen) handleCapture();
  }, [reportIssueOpen]);

  const shouldRenderDialog = Boolean(reportIssueOpen) || shouldShowFab;
  if (!shouldShowFab && !shouldRenderDialog) return null;

  const busy = submitting || capturing;

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle padding={"13px 13px !important"}>{dialogTitle}</DialogTitle>

      <DialogContent>
        <Stack spacing={2}>
          <Box>
            <input
              id="upload_evidence_0"
              type="file"
              accept="image/*,application/pdf"
              hidden
              onChange={handleAddManually}
            />
          </Box>

          <TextField
            fullWidth
            label="Title"
            value={computedTitleValue}
            disabled
            required
          />

          <Controller
            name="cc_email"
            control={control}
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

          {captureError && (
            <Typography color="error" variant="body2">
              {captureError}
            </Typography>
          )}

          {successMessage && (
            <Typography color="success.main" variant="body2">
              {successMessage}
            </Typography>
          )}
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
  );
}