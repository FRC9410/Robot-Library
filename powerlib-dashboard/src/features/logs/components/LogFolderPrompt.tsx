import { Button, Stack, Typography } from "@mui/material";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";

type LogFolderPromptProps = {
  /** What the folder is for, like "Pick the folder your logs are in." */
  message: string;
  onChoose: () => void;
};

/** Shown in place of a list of logs until a logs folder is picked. */
export function LogFolderPrompt({ message, onChoose }: LogFolderPromptProps) {
  return (
    <Stack spacing={2} sx={{ alignItems: "center", py: 6, textAlign: "center" }}>
      <Typography variant="body2" color="text.secondary">{message}</Typography>
      <Button variant="contained" startIcon={<FolderOpenIcon />} onClick={onChoose}>Choose logs folder</Button>
    </Stack>
  );
}
