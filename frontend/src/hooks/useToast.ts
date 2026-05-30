// Re-export from the global store so all call sites continue to work.
// The store is also directly callable outside React via `toast.error(...)`.
export { useToastStore as useToast } from '../stores/toast.store';
export { toast } from '../stores/toast.store';
