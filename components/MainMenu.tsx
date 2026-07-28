import { DropdownMenu, IconButton, Text } from "@radix-ui/themes";
import { GiElfHelmet } from "react-icons/gi";
import { reset } from "@/lib/engine";
import { downloadSession, exportState, importSession } from "@/lib/session";
import { useStateStore } from "@/lib/state";

export default function MainMenu() {
  const handleExport = () => {
    const sessionData = exportState();
    downloadSession(sessionData);
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const sessionData = await importSession(file);

      // Restore state from imported data using setAsync for proper state management
      await useStateStore.getState().setAsync(async (state) => {
        Object.assign(state, sessionData);
      });

      const hadPlugins = sessionData.plugins && Array.isArray(sessionData.plugins) && sessionData.plugins.length > 0;
      if (hadPlugins) {
        alert("Session loaded successfully! Note: Plugins have been restored as metadata only. You may need to reload or re-enable them in the plugin settings.");
      } else {
        alert("Session loaded successfully!");
      }
    } catch (error) {
      let message: string;
      if (error instanceof Error) {
        // Provide more specific messages based on error content
        if (error.message.includes("Invalid JSON")) {
          message = "The file is not a valid JSON. Please ensure it's a properly formatted session file.";
        } else if (error.message.includes("Invalid session data")) {
          message = `The session file is invalid or corrupted: ${error.message.replace('Invalid session data: ', '')}`;
        } else if (error.message.includes("Failed to read file")) {
          message = "Could not read the selected file. Please try again.";
        } else {
          message = `Failed to import session: ${error.message}`;
        }
      } else {
        message = "An unknown error occurred while importing the session.";
      }
      alert(message);
    } finally {
      // Reset the input so the same file can be selected again
      event.target.value = "";
    }
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <IconButton className="fixed top-3 left-3" size="4" variant="ghost" color="gray">
          <GiElfHelmet size="35" />
        </IconButton>
      </DropdownMenu.Trigger>

      <DropdownMenu.Content color="gray">
        <DropdownMenu.Item onClick={handleExport}>
          <Text size="5">Export session</Text>
        </DropdownMenu.Item>
        
        <DropdownMenu.Item asChild>
          <button
            type="button"
            onClick={() => {
              const input = document.createElement("input");
              input.type = "file";
              input.accept = ".json,application/json";
              input.onchange = (e) => handleImport(e as unknown as React.ChangeEvent<HTMLInputElement>);
              input.click();
            }}
          >
            <Text size="5">Import session</Text>
          </button>
        </DropdownMenu.Item>
        
        <DropdownMenu.Separator />
        
        <DropdownMenu.Item
          onClick={() => window.open("https://github.com/Karlmeister/waidrin/issues", "_blank", "noopener,noreferrer")}
        >
          <Text size="5">Report a bug</Text>
        </DropdownMenu.Item>
        <DropdownMenu.Separator />

        <DropdownMenu.Item color="red" onClick={reset}>
          <Text size="5">Reset state (wipes all progress)</Text>
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}

