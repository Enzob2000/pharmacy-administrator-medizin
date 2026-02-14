# Login and Orders Search - Technical Reference

## Data Capture from Login

The system captures critical IDs from the `grouppharmacy` object returned by the backend:

1.  **`id_group`**: Captured from `grouppharmacy.id`. Used as the main identifier for order searches.
2.  **`id_user`**: Captured from `grouppharmacy.proprietary.id`. Stored for future use if needed.

### Configuration

- **Store**: `useAuthStore` stores these in the `profile` object.
- **Auth**: `lib/auth.ts` handles the server-side extraction and NextAuth session propagation.

## Orders Search Endpoint

- **Endpoint**: `/admin/Orders/SearchOrdersAgents`
- **Method**: `POST`
- **Body required**:
  ```json
  {
    "id_group": "Captured-Group-ID",
    "date": "2026-02-12T..."
  }
  ```

## Global Debugging

- **Server Logs**: Check your terminal for `[Auth]` and `[Axios Request]` labels to see real-time data flow and catch 404 errors.
