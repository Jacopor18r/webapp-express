function errorsHandler(err, req, res, next) {

    if (err.status === 401) {
        return res.status(401).json({
            error: 'Richiesta non autorizzata',
        });
    }

    res.status(500);
    res.json({ error: err.message });
}

export default errorsHandler;