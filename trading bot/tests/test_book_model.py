from tbot.strategy import available


def test_book_model_registered():
    assert "book_model" in available()
