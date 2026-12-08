# Filekeeper

A local web app that uses OpenWorker Harness to organize a folder in the app workspace. Enter a relative folder such as `Downloads/`, then choose **Organize**. The agent recursively flattens files into the folder root, removes the original empty directories, and sorts every file into a new subfolder. The activity panel streams each tool call, and a final filesystem check prompts the agent to finish any leftover root files or original folders.

The harness tools are `list_directory`, `read_file`, `create_subdirectory`, `remove_empty_subdirectory`, `move_file`, and the approval-gated `move_file_to_confidential`. Their paths are confined to the chosen folder and moves never overwrite an existing file. `read_file` refuses `.env` and `.key` files; other files are checked for common API-key patterns and detected values are redacted before the agent receives their contents. Files flagged confidential can only enter `Confidential/` through the tool that asks for the user's approval.

The organizer keeps user-approved foldering preferences in a shared OpenWorker memory scope. If a run reaches a meaningful organization ambiguity not covered by memory, it asks up to two multiple-choice questions in the activity panel and uses the answers on future runs.

The server reads its OpenAI provider configuration and durable harness state location from the environment supplied by the app host. It serves the interface and API from the same Node process on `HOST`/`PORT` (defaults to `127.0.0.1:4000`). Start it with `npm start`; run the filesystem-tool checks with `npm test`.
