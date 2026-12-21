// A browser workspace is scoped to one origin and one browser profile.
export async function browserStorage(route: string, data: any): Promise<any> {
  if (!["save", "load"].includes(route))
    throw Error("This action requires a connected server.");
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("orbit-local", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("workspaces");
    req.onerror = () =>
      reject(Error("Allow browser storage for Orbit and try again."));
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction("workspaces", "readwrite");
      const store = tx.objectStore("workspaces"),
        read = store.get("personal");
      let result: any,
        err = "";
      read.onsuccess = () => {
        const old = read.result || {
          uid: crypto.randomUUID(),
          rev: 0,
          prefs: null,
          items: [],
          ai: false,
        };
        if (route === "load") {
          if (!read.result) store.put(old, "personal");
          result = old;
        } else if (old.rev !== data.rev || old.uid !== data.workspaceId) {
          err =
            "Another tab changed this workspace. Export your draft and reload.";
          tx.abort();
        } else {
          result = old.rev + 1;
          store.put(
            { ...old, rev: result, prefs: data.prefs, items: data.items },
            "personal",
          );
        }
      };
      tx.oncomplete = () => {
        db.close();
        resolve(result);
      };
      tx.onabort = () => {
        db.close();
        reject(
          Error(
            err ||
              "Browser storage failed. Check available space and export a backup.",
          ),
        );
      };
    };
  });
}
