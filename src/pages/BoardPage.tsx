import { useAuth } from "../context/AuthContext";
import { useBoardSync } from "../hooks/useBoardSync";
import { BoardCanvas } from "../components/BoardCanvas";
import "./BoardPage.css";

export function BoardPage() {
  const { user, signOut } = useAuth();
  const { items, status, addItem, updateItem, deleteItem } = useBoardSync(
    user!.id,
  );

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email ??
    "Пользователь";

  return (
    <div className="board-page">
      <header className="board-header">
        <div className="board-header__title">
          <span className="board-header__icon" aria-hidden>🎓</span>
          <div>
            <h1>Образовательная доска</h1>
            <p>Перетаскивайте карточки, панорамируйте и масштабируйте</p>
          </div>
        </div>

        <div className="board-header__hints">
          <span><kbd>Пробел</kbd> рука</span>
          <span><kbd>Колёсико</kbd> масштаб</span>
          <span><kbd>СКМ</kbd> панорама</span>
          <span><kbd>Del</kbd> удалить</span>
        </div>

        <div className="board-header__user">
          <span className="board-header__name" title={user?.email}>
            {displayName}
          </span>
          <button
            type="button"
            className="board-header__signout"
            onClick={signOut}
          >
            Выйти
          </button>
        </div>
      </header>

      <main className="board-main">
        <BoardCanvas
          items={items}
          syncStatus={status}
          onAddItem={addItem}
          onUpdateItem={updateItem}
          onDeleteItem={deleteItem}
        />
      </main>
    </div>
  );
}
